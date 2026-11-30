const pool = require("../config/db");

const getNotifications = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT activity.type, activity.id, activity.created_at,
              activity.actor_name, activity.post_id, activity.details
       FROM (
         SELECT 'like'::text AS type, l.id, l.created_at,
                COALESCE(NULLIF(actor.username, ''), actor.name, 'Someone') AS actor_name,
                p.id AS post_id, p.caption AS details
         FROM likes l
         JOIN posts p ON p.id = l.post_id
         JOIN users actor ON actor.id = l.user_id
         WHERE p.user_id = $1 AND l.user_id <> $1
         UNION ALL
         SELECT 'comment'::text AS type, c.id, c.created_at,
                COALESCE(NULLIF(actor.username, ''), actor.name, 'Someone') AS actor_name,
                p.id AS post_id, c.text AS details
         FROM comments c
         JOIN posts p ON p.id = c.post_id
         JOIN users actor ON actor.id = c.user_id
         WHERE p.user_id = $1 AND c.user_id <> $1
       ) AS activity
       ORDER BY activity.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );

    res.json({ success: true, notifications: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Could not load notifications" });
  }
};

module.exports = { getNotifications };
