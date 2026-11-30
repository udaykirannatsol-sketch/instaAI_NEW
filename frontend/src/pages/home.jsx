
import { useEffect, useRef, useState } from "react";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  Plus,
  Smile,
  Music2,
  Search,
  X,
  LoaderCircle,
  UserRound
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/authcontext";
import api from "../services/api";
import "./home.css";

const stories = [
  {
    id: 1,
    name: "Your Story",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
    own: true
  },
  {
    id: 2,
    name: "Rahul",
    username: "rahul",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200"
  },
  {
    id: 3,
    name: "Priya",
    username: "priya",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200"
  },
  {
    id: 4,
    name: "Sandeep",
    username: "sandeep",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200"
  },
  {
    id: 5,
    name: "Ananya",
    username: "ananya",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200"
  },
  {
    id: 6,
    name: "Kiran",
    username: "kiran",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200"
  }
];

const initialPosts = [
  {
    id: 1,
    name: "Travel Explorer",
    username: "@travel_explorer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
    caption: "Nature is not a place to visit. It is home. 🌿✨",
    likes: 1248,
    comments: 86,
    time: "2 hours ago"
  },
  {
    id: 2,
    name: "Rahul Photography",
    username: "@rahul_clicks",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200",
    image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900",
    caption: "Every sunset brings the promise of a new beginning. 🌅",
    likes: 856,
    comments: 42,
    time: "5 hours ago"
  },
  {
    id: 3,
    name: "Priya Lifestyle",
    username: "@priya_life",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900",
    caption: "Collect moments, not things. 🌸",
    likes: 2340,
    comments: 105,
    time: "1 day ago"
  }
];

function Home() {
  const location = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const storyFileRef = useRef(null);
  const storyClickTimerRef = useRef(null);
  const hiddenPostKey = `instaAI_hiddenPosts_${user?.id || user?.email || "guest"}`;
  const [hiddenPostIds, setHiddenPostIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(hiddenPostKey) || "[]").map(String); }
    catch { return []; }
  });
  const [posts, setPosts] = useState(() => initialPosts.filter((post) => !hiddenPostIds.includes(String(post.id))));
  const [savedPosts, setSavedPosts] = useState([]);
  const [postMenuId, setPostMenuId] = useState(null);
  const [reportPost, setReportPost] = useState(null);
  const [reportReason, setReportReason] = useState("spam");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [storyItems, setStoryItems] = useState(stories);
  const [showStoryComposer, setShowStoryComposer] = useState(false);
  const [viewingStory, setViewingStory] = useState(null);
  const [storyViewerIndex, setStoryViewerIndex] = useState(0);
  const [storyFile, setStoryFile] = useState(null);
  const [storyPreview, setStoryPreview] = useState("");
  const [storyCaption, setStoryCaption] = useState("");
  const [musicLanguage, setMusicLanguage] = useState("Telugu");
  const [musicEra, setMusicEra] = useState("old");
  const [musicSearch, setMusicSearch] = useState("");
  const [musicItems, setMusicItems] = useState([]);
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [musicLoading, setMusicLoading] = useState(false);
  const [musicError, setMusicError] = useState("");
  const [storySubmitting, setStorySubmitting] = useState(false);
  const [storyError, setStoryError] = useState("");
  const [storySuccess, setStorySuccess] = useState("");
  const [activeComments, setActiveComments] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  useEffect(() => () => {
    if (storyClickTimerRef.current) window.clearTimeout(storyClickTimerRef.current);
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/posts").then((response) => {
      if (!active) return;
      const feedPosts = response.data?.posts || [];
      if (!feedPosts.length) return;
      setPosts(feedPosts.filter((post) => !hiddenPostIds.includes(String(post.id))).map((post) => {
        const createdAt = post.created_at ? new Date(post.created_at) : null;
        const hoursAgo = createdAt ? Math.max(1, Math.floor((Date.now() - createdAt.getTime()) / 3600000)) : 1;
        return {
          ...post,
          userId: post.user_id,
          name: post.username || "InstaAI user",
          username: `@${post.username || "instaai_user"}`,
          avatar: post.avatar_url || `https://i.pravatar.cc/100?u=${encodeURIComponent(post.username || post.user_id)}`,
          image: post.image_url,
          likes: Number(post.likes_count || 0),
          comments: Number(post.comments_count || 0),
          liked: Boolean(post.is_liked),
          time: hoursAgo < 24 ? `${hoursAgo}h ago` : `${Math.floor(hoursAgo / 24)}d ago`,
        };
      }));
    }).catch(() => {});
    return () => { active = false; };
  }, [hiddenPostIds]);

  const markNotInterested = (post) => {
    const next = [...new Set([...hiddenPostIds, String(post.id)])];
    setHiddenPostIds(next);
    localStorage.setItem(hiddenPostKey, JSON.stringify(next));
    setPosts((current) => current.filter((item) => String(item.id) !== String(post.id)));
    setPostMenuId(null);
    setReportMessage("This post was removed from your feed.");
    window.setTimeout(() => setReportMessage(""), 3500);
  };

  const submitReport = async (event) => {
    event.preventDefault();
    if (!reportPost || reportSubmitting) return;
    setReportSubmitting(true);
    setReportError("");
    try {
      const response = await api.post(`/posts/${reportPost.id}/report`, { reason: reportReason });
      setReportMessage(response.data?.message || "Thanks. Your report was submitted.");
      setReportPost(null);
      setPostMenuId(null);
      window.setTimeout(() => setReportMessage(""), 4500);
    } catch (error) {
      setReportError(error.response?.data?.message || "Could not submit your report. Please try again.");
    } finally {
      setReportSubmitting(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get("/stories").then((response) => {
      if (!active) return;
      const entries = response.data?.stories || [];
      if (!entries.length) return;
      const grouped = new Map();
      entries.forEach((entry) => {
        const key = String(entry.user_id);
        if (!grouped.has(key)) grouped.set(key, { id: key, userId: key, name: entry.username, image: entry.avatar_url || entry.image_url, own: key === String(user?.id), entries: [] });
        grouped.get(key).entries.push(entry);
      });
      const liveStories = [...grouped.values()].map((item) => ({ ...item, name: item.own ? "Your Story" : item.name }));
      if (!liveStories.some((item) => item.own)) {
        liveStories.unshift({ id: "your-story", name: "Your Story", image: user?.avatar_url || `https://i.pravatar.cc/100?u=${encodeURIComponent(user?.username || user?.email || "me")}`, own: true, entries: [] });
      }
      setStoryItems(liveStories);
    }).catch(() => {});
    return () => { active = false; };
  }, [user?.id, user?.avatar_url, user?.username, user?.email]);

  useEffect(() => {
    if (!storyFile) {
      setStoryPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(storyFile);
    setStoryPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [storyFile]);

  useEffect(() => {
    if (!showStoryComposer) return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      setMusicLoading(true);
      setMusicError("");
      const eraTerm = musicEra === "old" ? "old classic songs" : "latest new songs";
      const term = `${musicLanguage} ${eraTerm} ${musicSearch}`.trim();
      try {
        const response = await api.get("/music", { params: { term, country: "in" } });
        if (active) setMusicItems(response.data?.items || []);
      } catch (error) {
        if (active) setMusicError(error.response?.data?.message || "Music catalog is unavailable right now.");
      } finally {
        if (active) setMusicLoading(false);
      }
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [showStoryComposer, musicLanguage, musicEra, musicSearch]);

  const openStoryComposer = () => {
    setStoryError("");
    setSelectedMusic(null);
    setShowStoryComposer(true);
  };

  useEffect(() => {
    if (!location.state?.openStoryComposer) return;
    openStoryComposer();
    navigate(location.pathname, { replace: true, state: null });
  }, [location.key]);

  const openOwnStory = () => {
    setStoryViewerIndex(0);
    setViewingStory(storyItems.find((story) => story.own) || null);
  };

  const openUserStory = (story) => {
    setStoryViewerIndex(0);
    setViewingStory(story);
    if (story.entries?.[0]?.id) api.post(`/stories/${story.entries[0].id}/view`).catch(() => {});
  };

  const handleOtherStoryClick = (story) => {
    if (storyClickTimerRef.current) {
      window.clearTimeout(storyClickTimerRef.current);
      storyClickTimerRef.current = null;
      openUserStory(story);
      return;
    }

    storyClickTimerRef.current = window.setTimeout(() => {
      storyClickTimerRef.current = null;
      navigate(`/users/${encodeURIComponent(story.userId || story.username || story.name)}`, {
        state: { profile: { id: story.userId, name: story.name, username: story.username, avatar_url: story.image } },
      });
    }, 280);
  };

  const submitStory = async (event) => {
    event.preventDefault();
    if (!storyFile) {
      setStoryError("Choose a photo or video from your gallery first.");
      return;
    }
    const formData = new FormData();
    formData.append("image", storyFile);
    formData.append("caption", storyCaption);
    if (selectedMusic) formData.append("music", JSON.stringify(selectedMusic));
    setStorySubmitting(true);
    setStoryError("");
    try {
      await api.post("/stories", formData);
      setShowStoryComposer(false);
      setStoryFile(null);
      setStoryCaption("");
      setSelectedMusic(null);
      setStorySuccess("Your story is live for 24 hours.");
      window.setTimeout(() => setStorySuccess(""), 4500);
      api.get("/stories").then((response) => {
        const entries = response.data?.stories || [];
        const ownEntries = entries.filter((entry) => String(entry.user_id) === String(user?.id));
        if (!ownEntries.length) return;
        setStoryItems((current) => {
          const others = current.filter((item) => !item.own);
          return [{ id: String(user?.id || "your-story"), userId: String(user?.id || ""), name: "Your Story", image: user?.avatar_url || ownEntries[0].image_url, own: true, entries: ownEntries }, ...others];
        });
      }).catch(() => {});
    } catch (error) {
      setStoryError(error.response?.data?.message || "Could not share your story. Please try again.");
    } finally {
      setStorySubmitting(false);
    }
  };

  const storyViewerEntries = viewingStory?.entries || [];
  const activeViewerStory = storyViewerEntries[storyViewerIndex];

  const toggleLike = (id) => {
    setPosts((currentPosts) =>
      currentPosts.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1)
            }
          : post
      )
    );
  };

  const toggleSave = (id) => {
    setSavedPosts((current) =>
      current.includes(id)
        ? current.filter((postId) => postId !== id)
        : [...current, id]
    );
  };

  const openComments = async (post) => {
    setActiveComments(post);
    setComments([]);
    setCommentError("");
    setCommentsLoading(true);
    try {
      const response = await api.get(`/comments/${post.id}`);
      setComments(response.data?.comments || []);
    } catch (error) {
      setCommentError(error.response?.data?.message || "Could not load comments. Please try again.");
    } finally {
      setCommentsLoading(false);
    }
  };

  const submitCommentForPost = async (post, event) => {
    event.preventDefault();
    const text = commentDraft.trim();
    if (!text || !post || commentSubmitting) return;
    setCommentSubmitting(true);
    setCommentError("");
    try {
      await api.post(`/comments/${post.id}`, { text });
      const response = await api.get(`/comments/${post.id}`);
      const nextComments = response.data?.comments || [];
      setComments(nextComments);
      setCommentDraft("");
      setPosts((current) => current.map((item) => item.id === post.id ? { ...item, comments: nextComments.length } : item));
    } catch (error) {
      setCommentError(error.response?.data?.message || "Could not post your comment. Please try again.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const submitComment = (event) => submitCommentForPost(activeComments, event);

  const sharePost = async (post) => {
    const url = new URL(`/#post-${post.id}`, window.location.origin).toString();
    try {
      if (navigator.share) await navigator.share({ title: `${post.name}'s post on InstaAI`, url });
      else {
        await navigator.clipboard.writeText(url);
        setReportMessage("Post link copied to clipboard.");
        window.setTimeout(() => setReportMessage(""), 3000);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setReportMessage("Could not share this post. Please try again.");
        window.setTimeout(() => setReportMessage(""), 3000);
      }
    }
  };

  return (
    <div className="home-page">

      <section className="home-welcome">
        <div>
          <span className="home-eyebrow">YOUR SOCIAL SPACE</span>
          <h1>Welcome to InstaAI <span>✦</span></h1>
          <p>Connect, share and discover something amazing.</p>
        </div>
        <div className="welcome-decoration">✦</div>
      </section>

      {/* Stories */}
      <section className="stories-section">
        <div className="home-section-heading">
          <div>
            <h2>Stories</h2>
            <p>See what's happening around you</p>
          </div>
          <span className="stories-count">See all</span>
        </div>

        <div className="stories-list">
          {storyItems.map((story) => (
            story.own ? (
              <div className="story-card" key={story.id}>
                <span className="story-ring own-story">
                  <button className="story-avatar-view" type="button" onDoubleClick={openOwnStory} aria-label="Double-click to open Your Story"><img src={story.image} alt="" /></button>
                  <button className="story-add" type="button" onClick={openStoryComposer} aria-label="Add to Your Story"><Plus size={13} /></button>
                </span>
                <span>{story.name}</span>
              </div>
            ) : (
              <button className="story-card" key={story.id} type="button" onClick={() => handleOtherStoryClick(story)} aria-label={`Click ${story.name}'s profile, double-click to view stories`}>
                <span className="story-ring"><img src={story.image} alt="" /></span>
                <span>{story.name}</span>
              </button>
            )
          ))}
        </div>
        {storySuccess && <p className="story-success" role="status">{storySuccess}</p>}
      </section>

      {showStoryComposer && (
        <div className="story-composer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowStoryComposer(false); }}>
          <section className="story-composer" role="dialog" aria-modal="true" aria-labelledby="story-composer-title">
            <header className="story-composer-header">
              <div><span className="home-eyebrow">YOUR MOMENT</span><h2 id="story-composer-title">Create a story</h2></div>
              <button type="button" className="story-close-button" onClick={() => setShowStoryComposer(false)} aria-label="Close story creator"><X size={19} /></button>
            </header>
            <form onSubmit={submitStory}>
              <input ref={storyFileRef} className="story-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,video/mp4,video/webm,video/quicktime" onChange={(event) => { const selected = event.target.files?.[0]; if (selected) { setStoryFile(selected); setStoryError(""); } }} />
              {storyPreview ? (
                <div className="story-media-preview">
                  {storyFile?.type.startsWith("video/") ? <video src={storyPreview} controls /> : <img src={storyPreview} alt="Story preview" />}
                  <button type="button" onClick={() => { setStoryFile(null); if (storyFileRef.current) storyFileRef.current.value = ""; }}>Change media</button>
                </div>
              ) : (
                <button className="story-gallery-picker" type="button" onClick={() => storyFileRef.current?.click()}>
                  <span><Plus size={22} /></span><strong>Choose from gallery</strong><small>Photo or video · visible for 24 hours</small>
                </button>
              )}

              <label className="story-field-label" htmlFor="story-caption">Caption</label>
              <input id="story-caption" className="story-caption-input" value={storyCaption} onChange={(event) => setStoryCaption(event.target.value)} placeholder="Add a caption..." maxLength={500} />

              <div className="story-music-section">
                <div className="story-music-title"><Music2 size={17} /><strong>Add music</strong><small>Optional</small></div>
                <div className="story-music-filters">
                  <select value={musicLanguage} onChange={(event) => setMusicLanguage(event.target.value)} aria-label="Music language">
                    <option>Telugu</option><option>Hindi</option>
                  </select>
                  <div className="story-era-tabs">
                    <button type="button" className={musicEra === "old" ? "selected" : ""} onClick={() => setMusicEra("old")}>Old classics</button>
                    <button type="button" className={musicEra === "new" ? "selected" : ""} onClick={() => setMusicEra("new")}>New hits</button>
                  </div>
                </div>
                <div className="story-music-search"><Search size={16} /><input value={musicSearch} onChange={(event) => setMusicSearch(event.target.value)} placeholder={`Search ${musicLanguage} songs...`} /><span>{musicLanguage}</span></div>
                {selectedMusic && <div className="selected-story-song"><Music2 size={16} /><span><b>{selectedMusic.name}</b><small>{selectedMusic.artist}</small></span><button type="button" onClick={() => setSelectedMusic(null)} aria-label="Remove song"><X size={16} /></button></div>}
                <div className="story-song-results">
                  {musicLoading ? <p className="story-music-hint"><LoaderCircle size={15} className="story-spinner" /> Finding songs...</p> : musicError ? <p className="story-music-hint">{musicError}</p> : musicItems.length ? musicItems.slice(0, 8).map((song) => (
                    <button key={song.id} type="button" className={`story-song-option ${selectedMusic?.id === song.id ? "selected" : ""}`} onClick={() => setSelectedMusic(song)}>
                      {song.artwork ? <img src={song.artwork} alt="" /> : <span className="story-song-art"><Music2 size={16} /></span>}
                      <span><b>{song.name}</b><small>{song.artist}</small></span><Plus size={15} />
                    </button>
                  )) : <p className="story-music-hint">Search classic or latest {musicLanguage} songs.</p>}
                </div>
              </div>

              {storyError && <p className="story-error" role="alert">{storyError}</p>}
              <button className="story-share-button" type="submit" disabled={storySubmitting}>{storySubmitting ? "Sharing story..." : "Share to story"}</button>
            </form>
          </section>
        </div>
      )}

      {viewingStory && (
        <div className="own-story-viewer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setViewingStory(null); }}>
          <section className="own-story-viewer" role="dialog" aria-modal="true" aria-label={`${viewingStory.name}'s stories`}>
            <header>
              <div className="story-viewer-user">
                <img src={viewingStory.image} alt="" />
                <div><strong>{viewingStory.own ? "Your Story" : viewingStory.name}</strong>{!viewingStory.own && <Link to={`/users/${encodeURIComponent(viewingStory.userId || viewingStory.username || viewingStory.name)}`} state={{ profile: { id: viewingStory.userId, name: viewingStory.name, username: viewingStory.username, avatar_url: viewingStory.image } }}>View profile</Link>}</div>
                <span>{activeViewerStory ? new Date(activeViewerStory.created_at).toLocaleString() : "Stories"}</span>
              </div>
              <button type="button" onClick={() => setViewingStory(null)} aria-label="Close story"><X size={19} /></button>
            </header>
            {activeViewerStory ? (
              <>
                <div className="own-story-media">
                  {/\.(mp4|webm|mov)(\?|$)/i.test(activeViewerStory.image_url || "")
                    ? <video src={activeViewerStory.image_url} controls autoPlay />
                    : <img src={activeViewerStory.image_url} alt={activeViewerStory.caption || `${viewingStory.name}'s story`} />}
                </div>
                {(activeViewerStory.caption || activeViewerStory.music_name) && <div className="own-story-details">
                  {activeViewerStory.caption && <p>{activeViewerStory.caption}</p>}
                  {activeViewerStory.music_name && <span><Music2 size={15} /> {activeViewerStory.music_name} · {activeViewerStory.music_artist}</span>}
                </div>}
                {storyViewerEntries.length > 1 && <div className="own-story-navigation">
                  <button type="button" disabled={storyViewerIndex === 0} onClick={() => { const index = storyViewerIndex - 1; setStoryViewerIndex(index); if (storyViewerEntries[index]?.id) api.post(`/stories/${storyViewerEntries[index].id}/view`).catch(() => {}); }}>Previous</button>
                  <span>{storyViewerIndex + 1} / {storyViewerEntries.length}</span>
                  <button type="button" disabled={storyViewerIndex === storyViewerEntries.length - 1} onClick={() => { const index = storyViewerIndex + 1; setStoryViewerIndex(index); if (storyViewerEntries[index]?.id) api.post(`/stories/${storyViewerEntries[index].id}/view`).catch(() => {}); }}>Next</button>
                </div>}
              </>
            ) : (
              <div className="own-story-empty"><span className="story-empty-icon">{viewingStory.own ? <Plus size={23} /> : <UserRound size={23} />}</span><h2>{viewingStory.own ? "No active story yet" : "No active stories"}</h2><p>{viewingStory.own ? "Share a photo or video and it will appear here for 24 hours." : `${viewingStory.name} has no active stories right now.`}</p>{viewingStory.own && <button type="button" onClick={() => { setViewingStory(null); openStoryComposer(); }}>Create a story</button>}</div>
            )}
          </section>
        </div>
      )}

      {/* Feed */}
      <section className="feed-section">
        <div className="home-section-heading">
          <div>
            <h2>Your Feed</h2>
            <p>Fresh updates from your community</p>
          </div>
          <span className="feed-live">● Live Feed</span>
        </div>

        <div className="feed-posts">
          {posts.map((post) => (
            <article className="post-card" id={`post-${post.id}`} key={post.id}>

              <div className="post-header">
                <Link className="post-user" to={`/users/${encodeURIComponent(post.userId || post.username?.replace(/^@/, "") || post.name)}`} state={{ profile: { id: post.userId || post.user_id, name: post.name, username: post.username?.replace(/^@/, ""), avatar_url: post.avatar } }} aria-label={`Open ${post.name}'s profile`}>
                  <img src={post.avatar} alt={post.name} />
                  <div>
                    <h3>{post.name}</h3>
                    <span>{post.username} · {post.time}</span>
                  </div>
                </Link>
                <div className="post-menu-anchor">
                  <button className="post-more" type="button" aria-label="More options" aria-expanded={postMenuId === post.id} onClick={() => setPostMenuId((current) => current === post.id ? null : post.id)}>
                    <MoreHorizontal size={22} />
                  </button>
                  {postMenuId === post.id && <div className="post-options-menu" role="menu">
                    <button type="button" role="menuitem" onClick={() => markNotInterested(post)}>Not interested</button>
                    <button type="button" role="menuitem" className="report-option" onClick={() => { setReportPost(post); setReportReason("spam"); setReportError(""); setPostMenuId(null); }}>Report</button>
                  </div>}
                </div>
              </div>

              <div className="post-image">
                {/\.(mp4|webm|mov)(\?|$)/i.test(post.image || "") ? <video src={post.image} aria-label="Post video" controls /> : <img src={post.image} alt="Post" />}
              </div>

              <div className="post-actions">
                <div className="post-action-left">
                  <button
                    className={post.liked ? "liked" : ""}
                    onClick={() => toggleLike(post.id)}
                    aria-label="Like post"
                  >
                    <Heart
                      size={23}
                      fill={post.liked ? "currentColor" : "none"}
                    />
                  </button>

                  <button type="button" aria-label={`Comment on ${post.name}'s post`} onClick={() => openComments(post)}>
                    <MessageCircle size={23} />
                  </button>

                  <button type="button" aria-label={`Share ${post.name}'s post`} onClick={() => sharePost(post)}>
                    <Send size={22} />
                  </button>
                </div>

                <button
                  className={savedPosts.includes(post.id) ? "saved" : ""}
                  onClick={() => toggleSave(post.id)}
                  aria-label="Save post"
                >
                  <Bookmark
                    size={23}
                    fill={savedPosts.includes(post.id) ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <div className="post-details">
                <strong>{post.likes.toLocaleString()} likes</strong>
                <p>
                  <b>{post.name}</b> {post.caption}
                </p>
                <button type="button" className="view-comments" onClick={() => openComments(post)}>
                  View all {post.comments} comments
                </button>
                <form className="add-comment" onSubmit={(event) => submitCommentForPost(post, event)}>
                  <Smile size={18} />
                  <input value={activeComments?.id === post.id ? commentDraft : ""} onFocus={() => setActiveComments(post)} onChange={(event) => { setActiveComments(post); setCommentDraft(event.target.value); }} placeholder="Add a comment..." aria-label="Add a comment" maxLength={2000} />
                  <button type="submit" disabled={!commentDraft.trim() || commentSubmitting}>{commentSubmitting ? "Posting…" : "Post"}</button>
                </form>
              </div>

            </article>
          ))}
        </div>
      </section>

      {reportMessage && <div className="feed-action-toast" role="status">{reportMessage}</div>}

      {activeComments && <div className="comments-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveComments(null); }}>
        <section className="comments-dialog" role="dialog" aria-modal="true" aria-labelledby="comments-title">
          <header><h2 id="comments-title">Comments</h2><button type="button" aria-label="Close comments" onClick={() => setActiveComments(null)}><X size={19} /></button></header>
          <div className="comments-list" aria-live="polite">
            {commentsLoading ? <p className="comments-empty">Loading comments…</p> : comments.length ? comments.map((comment) => <article className="comment-item" key={comment.id}><strong>{comment.username}</strong><p>{comment.text}</p><time>{new Date(comment.created_at).toLocaleDateString()}</time></article>) : <p className="comments-empty">No comments yet. Start the conversation.</p>}
          </div>
          {commentError && <p className="comments-error" role="alert">{commentError}</p>}
          <form className="comments-compose" onSubmit={submitComment}><input autoFocus value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} placeholder="Write a comment…" maxLength={2000} aria-label="Write a comment" /><button type="submit" disabled={!commentDraft.trim() || commentSubmitting}>{commentSubmitting ? "Posting…" : "Post"}</button></form>
        </section>
      </div>}

      {reportPost && <div className="report-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !reportSubmitting) setReportPost(null); }}>
        <section className="report-dialog" role="dialog" aria-modal="true" aria-labelledby="report-title">
          <button className="report-close" type="button" aria-label="Close report" onClick={() => setReportPost(null)} disabled={reportSubmitting}><X size={18} /></button>
          <span className="home-eyebrow">HELP KEEP INSTAAI SAFE</span>
          <h2 id="report-title">Report this post</h2>
          <p>Choose the reason that best describes the issue.</p>
          <form onSubmit={submitReport}>
            <label htmlFor="report-reason">Reason</label>
            <select id="report-reason" value={reportReason} onChange={(event) => setReportReason(event.target.value)}>
              <option value="spam">Spam</option>
              <option value="harassment">Bullying or harassment</option>
              <option value="false_information">False information</option>
              <option value="nudity">Nudity or sexual content</option>
              <option value="violence">Violence or dangerous content</option>
              <option value="other">Something else</option>
            </select>
            {reportError && <p className="report-error" role="alert">{reportError}</p>}
            <button className="report-submit" type="submit" disabled={reportSubmitting}>{reportSubmitting ? "Submitting..." : "Submit report"}</button>
          </form>
        </section>
      </div>}

    </div>
  );
}

export default Home;
