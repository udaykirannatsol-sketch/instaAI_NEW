import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Grid2X2, Heart, MessageCircle, UserRound } from "lucide-react";
import api from "../services/api";

function UserProfile() {
  const { userId } = useParams();
  const location = useLocation();
  const fallback = location.state?.profile || null;
  const [profile, setProfile] = useState(fallback);
  const [posts, setPosts] = useState([]);
  const [userStories, setUserStories] = useState([]);
  const [openStoryIndex, setOpenStoryIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    Promise.all([
      api.get(`/users/profile/${encodeURIComponent(userId)}`),
      api.get("/posts"),
    ]).then(([profileResponse, postsResponse]) => {
      if (!active) return;
      const user = profileResponse.data?.user;
      setProfile(user || fallback);
      setPosts((postsResponse.data?.posts || []).filter((post) => String(post.user_id) === String(user?.id)));
    }).catch(() => {
      if (active && !fallback) setNotFound(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [userId, fallback]);

  useEffect(() => {
    let active = true;
    api.get("/stories").then((response) => {
      if (!active || !profile?.id) return;
      setUserStories((response.data?.stories || []).filter((story) => String(story.user_id) === String(profile.id)));
    }).catch(() => {});
    return () => { active = false; };
  }, [profile?.id]);

  const name = profile?.name || profile?.username || "InstaAI user";
  const username = String(profile?.username || userId).replace(/^@/, "");
  const avatar = profile?.avatar_url || profile?.avatar || `https://i.pravatar.cc/180?u=${encodeURIComponent(username)}`;
  const cover = profile?.cover_url || "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1600&auto=format&fit=crop";

  return (
    <div className="page-shell profile-page profile-redesign">
      <Link className="user-profile-back" to="/"><ArrowLeft size={17} /> Back to feed</Link>
      {notFound ? <div className="profile-empty-state"><UserRound size={32} /><h2>Profile unavailable</h2><p>This account may have been removed or is private.</p></div> : <>
        <div className="profile-cover"><img src={cover} alt={`${name}'s cover`} /><span className="profile-cover-shade" /><span className="profile-cover-tag">COMMUNITY PROFILE</span></div>
        <section className="profile-overview user-profile-overview">
          <div className="profile-avatar-wrap"><img className="profile-avatar" src={avatar} alt={`${name}'s profile`} /></div>
          <div className="profile-identity">
            <div className="profile-name-line"><div><h1>{name}</h1><p>@{username}</p></div></div>
            <p className="profile-bio">{profile?.bio || "Sharing moments and exploring ideas."}</p>
          </div>
          <div className="profile-stats profile-stat-row">
            <span><b>{profile?.posts_count ?? posts.length}</b><small>Posts</small></span>
            <span><b>—</b><small>Followers</small></span>
            <span><b>—</b><small>Following</small></span>
            <span><b>{Number(profile?.likes_count || 0).toLocaleString()}</b><small>Likes</small></span>
          </div>
        </section>
        {userStories.length > 0 && <section className="user-stories-panel">
          <div className="user-stories-heading"><span className="home-eyebrow">ACTIVE STORIES</span><small>Only {name}'s stories</small></div>
          <div className="user-stories-list">
            {userStories.map((story, index) => (
              <button className="user-story-thumb" type="button" key={story.id} onClick={() => { setOpenStoryIndex(index); api.post(`/stories/${story.id}/view`).catch(() => {}); }}>
                <span className="user-story-thumb-image">
                  {/\.(mp4|webm|mov)(\?|$)/i.test(story.image_url || "") ? <video src={story.image_url} muted /> : <img src={story.image_url} alt="" />}
                </span>
                <small>{story.caption || `Story ${index + 1}`}</small>
              </button>
            ))}
          </div>
        </section>}
        <div className="user-profile-section-title"><Grid2X2 size={16} /><span>POSTS</span></div>
        {loading ? <div className="profile-empty-state">Loading posts…</div> : posts.length ? (
          <div className="profile-post-grid">{posts.map((post) => <article className="profile-post-tile" key={post.id}><img src={post.image_url} alt={post.caption || "Post"} /><div className="profile-post-overlay"><span><Heart size={17} fill="currentColor" /> {post.likes_count || 0}</span><span><MessageCircle size={17} fill="currentColor" /> {post.comments_count || 0}</span></div></article>)}</div>
        ) : <div className="profile-empty-state"><Grid2X2 size={30} /><h2>No posts yet</h2><p>Posts from this profile will appear here.</p></div>}
      </>}
      {openStoryIndex !== null && userStories[openStoryIndex] && <div className="own-story-viewer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpenStoryIndex(null); }}>
        <section className="own-story-viewer" role="dialog" aria-modal="true" aria-label={`${name}'s story`}>
          <header><div className="story-viewer-user"><img src={avatar} alt="" /><div><strong>{name}</strong><span>@{username}</span></div><span>{new Date(userStories[openStoryIndex].created_at).toLocaleString()}</span></div><button type="button" onClick={() => setOpenStoryIndex(null)} aria-label="Close story"><ArrowLeft size={19} /></button></header>
          <div className="own-story-media">
            {/\.(mp4|webm|mov)(\?|$)/i.test(userStories[openStoryIndex].image_url || "") ? <video src={userStories[openStoryIndex].image_url} controls autoPlay /> : <img src={userStories[openStoryIndex].image_url} alt={userStories[openStoryIndex].caption || `${name}'s story`} />}
          </div>
          {(userStories[openStoryIndex].caption || userStories[openStoryIndex].music_name) && <div className="own-story-details">{userStories[openStoryIndex].caption && <p>{userStories[openStoryIndex].caption}</p>}{userStories[openStoryIndex].music_name && <span>{userStories[openStoryIndex].music_name} · {userStories[openStoryIndex].music_artist}</span>}</div>}
          {userStories.length > 1 && <div className="own-story-navigation"><button type="button" disabled={openStoryIndex === 0} onClick={() => { const next = openStoryIndex - 1; setOpenStoryIndex(next); api.post(`/stories/${userStories[next].id}/view`).catch(() => {}); }}>Previous</button><span>{openStoryIndex + 1} / {userStories.length}</span><button type="button" disabled={openStoryIndex === userStories.length - 1} onClick={() => { const next = openStoryIndex + 1; setOpenStoryIndex(next); api.post(`/stories/${userStories[next].id}/view`).catch(() => {}); }}>Next</button></div>}
        </section>
      </div>}
    </div>
  );
}

export default UserProfile;
