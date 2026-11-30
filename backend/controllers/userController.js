const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const fs = require("fs/promises");
const path = require("path");

const getUsers = async (req, res) => {
  try {
    const search = (req.query.search || "").trim();
    const result = await pool.query(
      `SELECT id, name, username, avatar_url
       FROM users
       WHERE id <> $1
         AND COALESCE(preferences->>'privateAccount', 'false') <> 'true'
         AND ($2 = '' OR COALESCE(username, name, '') ILIKE '%' || $2 || '%')
         AND NOT EXISTS (
           SELECT 1 FROM users viewer,
             LATERAL jsonb_array_elements_text(COALESCE(viewer.preferences->'blockedUsers', '[]'::jsonb)) blocked(username)
           WHERE viewer.id = $1 AND LOWER(blocked.username) = LOWER(COALESCE(NULLIF(users.username, ''), users.name, ''))
         )
       ORDER BY COALESCE(username, name)
       LIMIT 50`,
      [req.user.id, search]
    );

    res.json({ success: true, users: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Could not load users" });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, username, email, bio, avatar_url, cover_url, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Could not load profile" });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const identifier = req.params.identifier;
    const lookupById = /^\d+$/.test(identifier);
    const result = await pool.query(
      `SELECT u.id, u.name, u.username, u.bio, u.avatar_url, u.cover_url, u.created_at,
              (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS posts_count,
              (SELECT COUNT(*) FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = u.id) AS likes_count
       FROM users u
       WHERE ${lookupById ? "u.id = $1" : "LOWER(u.username) = LOWER($1)"}
         AND (u.id = $2 OR COALESCE(u.preferences->>'privateAccount', 'false') <> 'true')`,
      [lookupById ? Number(identifier) : identifier.replace(/^@/, ""), req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: "Profile not found" });
    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Could not load profile" });
  }
};

const updateCover = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Choose a cover photo to upload" });
    }

    const previousCover = await pool.query(
      "SELECT cover_url FROM users WHERE id = $1",
      [req.user.id]
    );
    const result = await pool.query(
      `UPDATE users
       SET cover_url = $1
       WHERE id = $2
       RETURNING id, name, username, email, bio, avatar_url, cover_url`,
      [`/uploads/${req.file.filename}`, req.user.id]
    );

    if (!result.rows.length) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(404).json({ message: "User not found" });
    }

    const oldCoverUrl = previousCover.rows[0]?.cover_url;
    if (oldCoverUrl?.startsWith("/uploads/")) {
      await fs.unlink(path.join(__dirname, "..", "uploads", path.basename(oldCoverUrl))).catch(() => {});
    }

    res.json({ success: true, message: "Cover photo updated", user: result.rows[0] });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: "Cover photo update failed" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, username, bio, avatar_url } = req.body;
    const cleanName = typeof name === "string" ? name.trim() : null;
    const cleanUsername = typeof username === "string" ? username.trim() : null;
    const cleanBio = typeof bio === "string" ? bio.trim() : null;
    const cleanAvatarUrl = typeof avatar_url === "string" ? avatar_url.trim() : null;

    if (cleanName !== null && (!cleanName || cleanName.length > 100)) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Name must be between 1 and 100 characters" });
    }

    if (cleanUsername !== null && (cleanUsername.length < 3 || cleanUsername.length > 50)) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Username must be between 3 and 50 characters" });
    }

    if (cleanBio !== null && cleanBio.length > 500) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Bio must be 500 characters or fewer" });
    }

    const uploadedAvatarUrl = req.file ? `/uploads/${req.file.filename}` : cleanAvatarUrl;
    const previousAvatar = req.file ? await pool.query("SELECT avatar_url FROM users WHERE id = $1", [req.user.id]) : null;
    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           username = COALESCE($2, username),
           bio = COALESCE($3, bio),
           avatar_url = COALESCE($4, avatar_url)
       WHERE id = $5
       RETURNING id, name, username, email, bio, avatar_url`,
      [cleanName, cleanUsername, cleanBio, uploadedAvatarUrl, req.user.id]
    );

    if (!result.rows.length) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(404).json({ message: "User not found" });
    }

    const oldAvatarUrl = previousAvatar?.rows[0]?.avatar_url;
    if (req.file && oldAvatarUrl?.startsWith("/uploads/")) {
      await fs.unlink(path.join(__dirname, "..", "uploads", path.basename(oldAvatarUrl))).catch(() => {});
    }

    res.json({
      success: true,
      message: "Profile updated",
      user: result.rows[0],
    });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    if (error.code === "23505") {
      return res.status(409).json({ message: "That username is already taken" });
    }
    res.status(500).json({ message: "Profile update failed" });
  }
};

const getPreferences = async (req, res) => {
  try {
    const result = await pool.query("SELECT preferences FROM users WHERE id = $1", [req.user.id]);
    if (!result.rows.length) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, preferences: result.rows[0].preferences || {} });
  } catch (error) {
    res.status(500).json({ message: "Could not load settings" });
  }
};

const updatePreferences = async (req, res) => {
  const allowedKeys = new Set([
    "darkTheme", "likeNotifications", "commentNotifications", "hideLikeCount",
    "autoplayVideos", "reduceMotion", "privateAccount", "hiddenWords",
    "blockedUsers", "appLanguage", "mediaQuality", "accessibilityCaptions",
    "appOptions",
  ]);
  const patch = {};
  for (const [key, value] of Object.entries(req.body || {})) {
    if (!allowedKeys.has(key)) continue;
    if (["darkTheme", "likeNotifications", "commentNotifications", "hideLikeCount", "autoplayVideos", "reduceMotion", "privateAccount", "accessibilityCaptions"].includes(key) && typeof value === "boolean") patch[key] = value;
    if (["hiddenWords", "appLanguage", "mediaQuality"].includes(key) && typeof value === "string") patch[key] = value.slice(0, key === "hiddenWords" ? 1500 : 40);
    if (key === "blockedUsers" && Array.isArray(value)) patch[key] = [...new Set(value.map((name) => String(name).trim().replace(/^@/, "").slice(0, 50)).filter(Boolean))].slice(0, 100);
    if (key === "appOptions" && value && typeof value === "object" && !Array.isArray(value)) {
      patch[key] = Object.fromEntries(Object.entries(value).slice(0, 60).map(([option, setting]) => [
        option.slice(0, 60),
        typeof setting === "string" ? setting.slice(0, 2000)
          : typeof setting === "boolean" || typeof setting === "number" ? setting
            : Array.isArray(setting) ? setting.slice(0, 100).map((entry) => String(entry).slice(0, 100))
              : undefined,
      ]).filter(([, setting]) => setting !== undefined));
    }
  }
  try {
    const result = await pool.query(
      `UPDATE users SET preferences = COALESCE(preferences, '{}'::jsonb) || $1::jsonb
       WHERE id = $2 RETURNING preferences`,
      [JSON.stringify(patch), req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, preferences: result.rows[0].preferences || {} });
  } catch (error) {
    res.status(500).json({ message: "Could not save settings" });
  }
};

const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must contain at least 8 characters" });
    }

    const result = await pool.query(
      "SELECT password FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    const validPassword = await bcrypt.compare(currentPassword, result.rows[0].password);
    if (!validPassword) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.query(
      "UPDATE users SET password = $1 WHERE id = $2",
      [hashedPassword, req.user.id]
    );
    res.json({ success: true, message: "Password updated" });
  } catch (error) {
    res.status(500).json({ message: "Password update failed" });
  }
};

module.exports = { getUsers, getMyProfile, getUserProfile, updateProfile, updateCover, updatePassword, getPreferences, updatePreferences };
