const pool = require("../config/db");
const fs = require("fs/promises");
const path = require("path");

const createPost = async (req, res) => {
  try {
    const { caption } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    if (!image_url) {
      return res.status(400).json({
        message: "Choose a photo to upload",
      });
    }

    const result = await pool.query(
      `INSERT INTO posts (user_id, image_url, caption)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, image_url, caption || ""]
    );

    res.status(201).json({
      success: true,
      message: "Post created",
      post: result.rows[0],
    });
  } catch (error) {
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    res.status(500).json({ message: "Post creation failed" });
  }
};

const getPosts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.user_id, p.image_url, p.caption, p.created_at,
              COALESCE(NULLIF(u.username, ''), u.name, 'InstaAI user') AS username,
              u.avatar_url,
              (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count,
              EXISTS(
                SELECT 1 FROM likes l
                WHERE l.post_id = p.id AND l.user_id = $1
              ) AS is_liked
       FROM posts p
       JOIN users u ON u.id = p.user_id
       JOIN users viewer ON viewer.id = $1
       WHERE (p.user_id = viewer.id OR COALESCE(u.preferences->>'privateAccount', 'false') <> 'true')
         AND NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements_text(COALESCE(viewer.preferences->'blockedUsers', '[]'::jsonb)) blocked(username)
           WHERE LOWER(blocked.username) = LOWER(COALESCE(NULLIF(u.username, ''), u.name, ''))
         )
         AND NOT EXISTS (
           SELECT 1 FROM unnest(string_to_array(COALESCE(viewer.preferences->>'hiddenWords', ''), ',')) hidden_word
           WHERE length(trim(hidden_word)) > 0
             AND POSITION(lower(trim(hidden_word)) IN lower(COALESCE(p.caption, ''))) > 0
         )
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, posts: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch posts" });
  }
};

const deletePost = async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM posts WHERE id = $1 AND user_id = $2 RETURNING id, image_url",
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Post not found or you cannot delete this post",
      });
    }

    const imageUrl = result.rows[0].image_url;
    if (imageUrl?.startsWith("/uploads/")) {
      const imagePath = path.join(__dirname, "..", imageUrl.slice(1));
      await fs.unlink(imagePath).catch(() => {});
    }

    res.json({ success: true, message: "Post deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete post" });
  }
};

const reportPost = async (req, res) => {
  const allowedReasons = new Set([
    "spam",
    "harassment",
    "false_information",
    "nudity",
    "violence",
    "other",
  ]);
  const postId = Number(req.params.id);
  const reason = typeof req.body?.reason === "string" ? req.body.reason : "";
  if (!Number.isInteger(postId) || postId < 1 || !allowedReasons.has(reason)) {
    return res.status(400).json({ message: "Choose a valid report reason" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO post_reports (post_id, reporter_id, reason)
       SELECT p.id, $2, $3 FROM posts p WHERE p.id = $1
       ON CONFLICT (post_id, reporter_id) DO NOTHING
       RETURNING id`,
      [postId, req.user.id, reason]
    );
    if (!result.rowCount) {
      const post = await pool.query("SELECT id FROM posts WHERE id = $1", [postId]);
      if (!post.rowCount) return res.status(404).json({ message: "Post not found" });
      return res.json({ success: true, message: "You already reported this post. Thank you." });
    }
    res.status(201).json({ success: true, message: "Thanks. Your report was submitted for review." });
  } catch (error) {
    res.status(500).json({ message: "Could not submit your report" });
  }
};

module.exports = { createPost, getPosts, deletePost, reportPost };
