const pool = require("../config/db");
const canViewPost = require("../utils/postVisibility");

const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const postId = req.params.postId;

    if (!await canViewPost(postId, req.user.id)) return res.status(404).json({ message: "Post not found" });

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const result = await pool.query(
      `INSERT INTO comments (post_id, user_id, text)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [postId, req.user.id, text.trim()]
    );

    res.status(201).json({
      success: true,
      comment: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Could not add comment" });
  }
};

const getComments = async (req, res) => {
  try {
    if (!await canViewPost(req.params.postId, req.user.id)) return res.status(404).json({ message: "Post not found" });
    const result = await pool.query(
      `SELECT c.id, c.text, c.created_at, u.name AS username
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [req.params.postId]
    );

    res.json({ success: true, comments: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch comments" });
  }
};

module.exports = { addComment, getComments };
