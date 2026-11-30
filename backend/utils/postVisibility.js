const pool = require("../config/db");

const canViewPost = async (postId, viewerId) => {
  const result = await pool.query(
    `SELECT p.id
     FROM posts p
     JOIN users owner ON owner.id = p.user_id
     JOIN users viewer ON viewer.id = $2
     WHERE p.id = $1
       AND (p.user_id = viewer.id OR COALESCE(owner.preferences->>'privateAccount', 'false') <> 'true')
       AND NOT EXISTS (
         SELECT 1 FROM jsonb_array_elements_text(COALESCE(viewer.preferences->'blockedUsers', '[]'::jsonb)) blocked(username)
         WHERE LOWER(blocked.username) = LOWER(COALESCE(NULLIF(owner.username, ''), owner.name, ''))
       )`,
    [postId, viewerId]
  );
  return result.rows.length > 0;
};

module.exports = canViewPost;
