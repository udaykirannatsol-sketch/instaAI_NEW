const pool = require("../config/db");
const canViewPost = require("../utils/postVisibility");

const toggleLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    if (!await canViewPost(postId, req.user.id)) return res.status(404).json({ message: "Post not found" });

    const existing = await pool.query(
      "SELECT id FROM likes WHERE post_id = $1 AND user_id = $2",
      [postId, req.user.id]
    );

    if (existing.rows.length > 0) {
      await pool.query(
        "DELETE FROM likes WHERE post_id = $1 AND user_id = $2",
        [postId, req.user.id]
      );

      return res.json({ success: true, liked: false });
    }

    await pool.query(
      "INSERT INTO likes (post_id, user_id) VALUES ($1, $2)",
      [postId, req.user.id]
    );

    res.json({ success: true, liked: true });
  } catch (error) {
    res.status(500).json({ message: "Like operation failed" });
  }
};

module.exports = { toggleLike };
