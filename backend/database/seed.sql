INSERT INTO users (name, username, email, password, bio, avatar_url)
VALUES (
  'Demo User',
  'demo',
  'demo@instaai.local',
  crypt('demo1234', gen_salt('bf', 12)),
  'Sharing moments and exploring ideas.',
  'https://i.pravatar.cc/150?img=12'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO posts (user_id, image_url, caption)
SELECT id,
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=88',
  'Explore the beautiful world!'
FROM users WHERE email = 'demo@instaai.local'
ON CONFLICT DO NOTHING;
