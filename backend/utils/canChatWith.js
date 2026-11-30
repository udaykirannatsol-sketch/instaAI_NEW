const pool = require("../config/db");

const canChatWith = async (firstUserId, secondUserId) => {
  const result = await pool.query(
    `SELECT 1
     FROM users first_user
     JOIN users second_user ON second_user.id = $2
     WHERE first_user.id = $1
       AND NOT EXISTS (
         SELECT 1
         FROM jsonb_array_elements_text(COALESCE(first_user.preferences->'blockedUsers', '[]'::jsonb)) first_blocked(username)
         WHERE LOWER(first_blocked.username) = LOWER(COALESCE(NULLIF(second_user.username, ''), second_user.name, ''))
       )
       AND NOT EXISTS (
         SELECT 1
         FROM jsonb_array_elements_text(COALESCE(second_user.preferences->'blockedUsers', '[]'::jsonb)) second_blocked(username)
         WHERE LOWER(second_blocked.username) = LOWER(COALESCE(NULLIF(first_user.username, ''), first_user.name, ''))
       )`,
    [firstUserId, secondUserId]
  );
  return result.rowCount > 0;
};

module.exports = canChatWith;
