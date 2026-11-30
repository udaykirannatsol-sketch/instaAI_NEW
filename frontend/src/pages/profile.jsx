import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bookmark, Clapperboard, Grid2X2, Heart, ImagePlus, LockKeyhole, MessageCircle, Plus, UserRound, X, Share2, Menu, BarChart3, ChevronDown, Scissors, CirclePlus, Radio, TrendingUp, Camera, Sparkles } from "lucide-react";
import { useAuth } from "../context/authcontext";
import api from "../services/api";

const profileTabs = [
  { id: "posts", label: "Posts", icon: Grid2X2 },
  { id: "reels", label: "Reels", icon: Clapperboard },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "tagged", label: "Tagged", icon: UserRound },
];

function Profile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const [profile, setProfile] = useState(user || {});
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [avatarStatus, setAvatarStatus] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [showHighlightCreator, setShowHighlightCreator] = useState(false);
  const [highlightTitle, setHighlightTitle] = useState("");
  const [highlightPostId, setHighlightPostId] = useState("");
  const [activeHighlight, setActiveHighlight] = useState(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [createNotice, setCreateNotice] = useState("");
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const highlightStorageKey = `instaAI_highlights_${user?.id || user?.email || "me"}`;
  const [highlights, setHighlights] = useState(() => {
    try { return JSON.parse(localStorage.getItem(highlightStorageKey) || "[]"); }
    catch { return []; }
  });

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/users/me"), api.get("/posts")])
      .then(([profileResponse, postsResponse]) => {
        if (!active) return;
        const currentProfile = profileResponse.data?.user || user || {};
        setProfile(currentProfile);
        const allPosts = postsResponse.data?.posts || [];
        setPosts(allPosts.filter((post) => String(post.user_id) === String(currentProfile.id)));
      })
      .catch(() => {
        if (active) setLoadError("Couldn't load your profile right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user]);

  const displayName = profile.name || user?.name || "InstaAI User";
  const username = profile.username || (profile.email ? profile.email.split("@")[0] : "instaai_user");
  const avatar = profile.avatar_url || `https://i.pravatar.cc/180?u=${encodeURIComponent(username)}`;
  const cover = profile.cover_url || "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1600&auto=format&fit=crop";
  const likes = useMemo(() => posts.reduce((sum, post) => sum + Number(post.likes_count || 0), 0), [posts]);

  const shareProfile = async () => {
    const profileUrl = `${window.location.origin}/users/${encodeURIComponent(username)}`;
    try {
      if (navigator.share) await navigator.share({ title: `${displayName} on InstaAI`, url: profileUrl });
      else { await navigator.clipboard.writeText(profileUrl); setShareStatus("Profile link copied"); }
    } catch (error) {
      if (error.name !== "AbortError") setShareStatus("Could not share profile link");
    }
    window.setTimeout(() => setShareStatus(""), 2500);
  };

  const handleCreateOption = (option) => {
    setShowCreateMenu(false);
    if (option === "highlights") { setShowHighlightCreator(true); return; }
    if (option === "story") { navigate("/", { state: { openStoryComposer: true } }); return; }
    if (option === "post") { navigate("/create"); return; }
    if (option === "reel" || option === "edits" || option === "instants") {
      navigate(`/create?type=${option}`);
      return;
    }
    setCreateNotice(option === "live"
      ? "Live needs a streaming service and server support, which this app does not have yet."
      : "Ad campaigns need an ads account and payment setup, which this app does not have yet.");
  };

  useEffect(() => {
    localStorage.setItem(highlightStorageKey, JSON.stringify(highlights));
  }, [highlightStorageKey, highlights]);

  const saveHighlight = (event) => {
    event.preventDefault();
    const post = posts.find((item) => String(item.id) === String(highlightPostId));
    const title = highlightTitle.trim();
    if (!title || !post) return;
    const next = [...highlights, { id: `${Date.now()}`, title, image: post.image_url, caption: post.caption || "", postId: post.id }];
    setHighlights(next);
    setHighlightTitle("");
    setHighlightPostId("");
    setShowHighlightCreator(false);
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarStatus("Select an image for your profile photo.");
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarStatus("Profile photos must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);
    setUploadingAvatar(true);
    setAvatarStatus("");
    try {
      const response = await api.put("/users/me", formData);
      const updatedProfile = response.data?.user;
      if (updatedProfile) {
        setProfile((current) => ({ ...current, ...updatedProfile }));
        updateUser?.(updatedProfile);
      }
      setAvatarStatus("Profile photo updated.");
    } catch (error) {
      setAvatarStatus(error.response?.data?.message || "Could not update your profile photo.");
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const handleCoverChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarStatus("Select an image for your cover photo.");
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarStatus("Cover photos must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("cover", file);
    setUploadingAvatar(true);
    setAvatarStatus("");
    try {
      const response = await api.put("/users/me/cover", formData);
      const updatedProfile = response.data?.user;
      if (updatedProfile) {
        setProfile((current) => ({ ...current, ...updatedProfile }));
        updateUser?.(updatedProfile);
      }
      setAvatarStatus("Cover photo updated.");
    } catch (error) {
      setAvatarStatus(error.response?.data?.message || "Could not update your cover photo.");
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  return (
    <div className="page-shell profile-page profile-redesign instagram-profile">
      <header className="instagram-profile-header"><button type="button" aria-label="Create" onClick={() => setShowCreateMenu(true)}><Plus size={28} /></button><div className="instagram-account-switcher"><button type="button" className="instagram-username" aria-label="Open account menu" aria-expanded={showAccountMenu} aria-controls="profile-account-menu" onClick={() => setShowAccountMenu((open) => !open)}>{username}<ChevronDown size={17} /></button>{showAccountMenu && <nav className="profile-account-menu" id="profile-account-menu" aria-label="Account menu"><Link to="/profile" onClick={() => setShowAccountMenu(false)}>Your profile</Link><Link to="/edit-profile" onClick={() => setShowAccountMenu(false)}>Edit profile</Link><Link to="/settings" onClick={() => setShowAccountMenu(false)}>Settings</Link></nav>}</div><Link to="/settings" aria-label="Settings"><Menu size={25} /></Link></header>
      {showCreateMenu && <div className="create-menu-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreateMenu(false); }}><section className="create-menu-sheet" role="dialog" aria-modal="true" aria-labelledby="create-menu-title"><span className="create-menu-handle" /><h2 id="create-menu-title">Create</h2><div className="create-menu-options">
        <button type="button" onClick={() => handleCreateOption("reel")}><Clapperboard /><span>Reel</span></button>
        <button type="button" onClick={() => handleCreateOption("edits")}><Scissors /><span>Edits</span><small>New</small></button>
        <button type="button" onClick={() => handleCreateOption("post")}><Grid2X2 /><span>Post</span></button>
        <button type="button" onClick={() => handleCreateOption("story")}><CirclePlus /><span>Story</span></button>
        <button type="button" onClick={() => handleCreateOption("instants")}><Sparkles /><span>Instants</span></button>
        <button type="button" onClick={() => handleCreateOption("highlights")}><Camera /><span>Highlights</span></button>
        <button type="button" onClick={() => handleCreateOption("live")}><Radio /><span>Live</span></button>
        <button type="button" onClick={() => handleCreateOption("ad")}><TrendingUp /><span>Ad</span></button>
      </div></section></div>}
      {createNotice && <div className="highlight-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateNotice(""); }}><section className="highlight-dialog" role="dialog" aria-modal="true" aria-labelledby="create-notice-title"><header><h2 id="create-notice-title">Not available yet</h2><button type="button" onClick={() => setCreateNotice("")} aria-label="Close"><X size={19} /></button></header><p>{createNotice}</p><button className="highlight-save" type="button" onClick={() => setCreateNotice("")}>Got it</button></section></div>}
      <div className="profile-cover">
        <img src={cover} alt="Profile cover" />
        <span className="profile-cover-shade" />
        <input ref={coverInputRef} className="profile-avatar-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={handleCoverChange} aria-label="Choose a cover photo" />
      </div>

      <section className="profile-overview">
        <div className="profile-avatar-wrap">
          <img className="profile-avatar" src={avatar} alt={`${displayName}'s profile`} />
          <input ref={avatarInputRef} className="profile-avatar-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={handleAvatarChange} aria-label="Choose a profile photo" />
          <button className="profile-avatar-add" type="button" onClick={() => setShowPhotoOptions((open) => !open)} disabled={uploadingAvatar} aria-label="Change profile or cover photo" aria-expanded={showPhotoOptions}>
            {uploadingAvatar ? <span className="avatar-upload-spinner" /> : <Plus size={17} />}
          </button>
          {showPhotoOptions && <div className="profile-photo-menu">
            <button type="button" onClick={() => { setShowPhotoOptions(false); avatarInputRef.current?.click(); }}>Change profile photo</button>
            <button type="button" onClick={() => { setShowPhotoOptions(false); coverInputRef.current?.click(); }}>Change cover background</button>
          </div>}
        </div>

        <div className="profile-identity">
          <div className="profile-name-line">
            <div><h1>{displayName}</h1><p>@{username}</p></div>
          </div>
          <p className="profile-bio">{profile.bio || "A little bit of life, shared with the people who matter."}</p>
          {profile.email && <span className="profile-contact">{profile.email}</span>}
        </div>

        {avatarStatus && <p className="profile-avatar-status" role="status">{avatarStatus}</p>}

        <div className="profile-stats profile-stat-row"><span><b>{posts.length}</b><small>posts</small></span><span><b>—</b><small>followers</small></span><span><b>—</b><small>following</small></span></div>
      </section>

      <section className="profile-action-area">
        <button className="profile-dashboard" type="button" onClick={() => setShowDashboard(true)}><span><BarChart3 size={21} /><strong>Professional dashboard</strong></span><small><b>{likes.toLocaleString()}</b> likes across your posts</small></button>
        <div className="profile-actions"><Link to="/edit-profile">Edit profile</Link><button type="button" onClick={shareProfile}><Share2 size={16} />Share profile</button><a href={`https://wa.me/?text=${encodeURIComponent(`${displayName} on InstaAI: ${window.location.origin}/users/${username}`)}`} target="_blank" rel="noreferrer">WhatsApp</a></div>
        {shareStatus && <span className="profile-share-status" role="status">{shareStatus}</span>}
      </section>

      <section className="profile-highlights" aria-label="Story highlights">
        <button className="profile-highlight add-highlight" type="button" onClick={() => setShowHighlightCreator(true)}><span><ImagePlus size={21} /></span><small>New</small></button>
        {[
          { id: "travel", title: "Travel", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900", caption: "Travel" },
          { id: "moments", title: "Moments", image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900", caption: "Moments" },
          { id: "days", title: "Days", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900", caption: "Days" },
          ...highlights,
        ].map((highlight) => <button className="profile-highlight highlight-button" type="button" key={highlight.id} onClick={() => setActiveHighlight(highlight)} aria-label={`Open ${highlight.title} highlight`}><span className="highlight-ring"><img src={highlight.image} alt="" /></span><small>{highlight.title}</small></button>)}
      </section>

      {showHighlightCreator && <div className="highlight-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHighlightCreator(false); }}><section className="highlight-dialog" role="dialog" aria-modal="true" aria-labelledby="highlight-create-title"><header><h2 id="highlight-create-title">Create a highlight</h2><button type="button" onClick={() => setShowHighlightCreator(false)} aria-label="Close"><X size={19} /></button></header>{posts.length ? <form onSubmit={saveHighlight}><label htmlFor="highlight-title">Highlight name</label><input id="highlight-title" value={highlightTitle} onChange={(event) => setHighlightTitle(event.target.value)} placeholder="e.g. Weekend trip" maxLength={30} required /><label htmlFor="highlight-post">Choose a post</label><select id="highlight-post" value={highlightPostId} onChange={(event) => setHighlightPostId(event.target.value)} required><option value="">Select a post</option>{posts.map((post) => <option value={post.id} key={post.id}>{post.caption?.slice(0, 70) || "Untitled post"}</option>)}</select><button className="highlight-save" type="submit">Save highlight</button></form> : <div className="highlight-no-posts"><ImagePlus size={24} /><p>Create a post first, then you can save it to a highlight.</p><Link to="/create" className="profile-edit-button">Create a post</Link></div>}</section></div>}

      {activeHighlight && <div className="highlight-viewer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveHighlight(null); }}><section className="highlight-viewer" role="dialog" aria-modal="true" aria-label={`${activeHighlight.title} highlight`}><header><strong>{activeHighlight.title}</strong><button type="button" onClick={() => setActiveHighlight(null)} aria-label="Close highlight">×</button></header><img src={activeHighlight.image} alt={activeHighlight.caption || `${activeHighlight.title} highlight`} />{activeHighlight.caption && <p>{activeHighlight.caption}</p>}</section></div>}

      {showDashboard && <div className="highlight-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowDashboard(false); }}><section className="highlight-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-dashboard-title"><header><h2 id="profile-dashboard-title">Professional dashboard</h2><button type="button" onClick={() => setShowDashboard(false)} aria-label="Close"><X size={19} /></button></header><p>Your profile at a glance</p><div className="dashboard-metrics"><span><b>{posts.length}</b><small>posts</small></span><span><b>{likes.toLocaleString()}</b><small>likes</small></span><span><b>{highlights.length}</b><small>highlights</small></span></div><Link to="/create" className="profile-edit-button" onClick={() => setShowDashboard(false)}>Create a post</Link></section></div>}

      <nav className="profile-tabs" aria-label="Profile content">
        {profileTabs.map(({ id, label, icon: Icon }) => (
          <button key={id} className={activeTab === id ? "profile-tab active" : "profile-tab"} onClick={() => setActiveTab(id)}>
            <Icon size={17} /><span>{label}</span>
          </button>
        ))}
      </nav>

      {loadError && <p className="profile-load-error" role="status">{loadError}</p>}
      {activeTab === "posts" && (
        loading ? <div className="profile-empty-state">Loading your posts…</div> : posts.length ? (
          <div className="profile-post-grid">
            {posts.map((post) => (
              <article className="profile-post-tile" key={post.id}>
                {/\.(mp4|webm|mov)(\?|$)/i.test(post.image_url || "") ? <video src={post.image_url} aria-label={post.caption || "Your video"} controls /> : <img src={post.image_url} alt={post.caption || "Your post"} />}
                <div className="profile-post-overlay"><span><Heart size={17} fill="currentColor" /> {post.likes_count || 0}</span><span><MessageCircle size={17} fill="currentColor" /> {post.comments_count || 0}</span></div>
              </article>
            ))}
          </div>
        ) : (
          <div className="profile-empty-state">
            {activeTab === "saved" ? <Bookmark size={30} /> : activeTab === "reels" ? <Clapperboard size={30} /> : activeTab === "tagged" ? <LockKeyhole size={30} /> : <ImagePlus size={30} />}
            <h2>{activeTab === "posts" ? "Share your first moment" : `${profileTabs.find((tab) => tab.id === activeTab)?.label} will show here`}</h2>
            <p>{activeTab === "posts" ? "Your photos and videos will appear on your profile." : "This part of your profile is ready when you are."}</p>
            {activeTab === "posts" && <Link to="/create" className="profile-edit-button">Create a post</Link>}
          </div>
        )
      )}
      {activeTab !== "posts" && (
        <div className="profile-empty-state">
          {activeTab === "saved" ? <Bookmark size={30} /> : activeTab === "reels" ? <Clapperboard size={30} /> : <LockKeyhole size={30} />}
          <h2>{profileTabs.find((tab) => tab.id === activeTab)?.label} will show here</h2>
          <p>This part of your profile is ready when you are.</p>
        </div>
      )}
    </div>
  );
}

export default Profile;
