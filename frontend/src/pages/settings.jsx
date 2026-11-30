import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, Archive, Accessibility, ArrowLeft, Bell, Bookmark, ChartNoAxesColumn, ChevronRight,
  CircleHelp, Clock3, CreditCard, Download, Eye, FileText, Globe2, Heart, Info, Languages, LockKeyhole,
  LogOut, MessageCircle, MonitorSmartphone, MoreHorizontal, RotateCcw, Shield, ShieldBan, SlidersHorizontal,
  Sparkles, Star, Tablet, User, UserRoundPlus, Users, Wallet, Wifi,
} from "lucide-react";
import { useAuth } from "../context/authcontext";
import { useTheme } from "../context/themecontext";
import api from "../services/api";

const sections = [
  { title: "Family Center", items: [
    ["Supervision for Teen Accounts", "supervision", Shield, "toggle", "Turn on supervision reminders for this account."],
  ] },
  { title: "How you use InstaAI", items: [
    ["Saved", "saved", Bookmark, "info", "Your saved posts are available from your profile. Use the bookmark button on a post to save it."],
    ["Archive", "archive", Archive, "info", "Archived stories and posts will appear here when archive support is enabled for your account."],
    ["Your activity", "activity", Activity, "info", "Review your posts and account activity from your profile and notifications."],
    ["Notifications", "notifications", Bell, "toggle", "Choose whether InstaAI sends you like and comment notifications."],
    ["Time management", "timeManagement", Clock3, "select", "Set a daily reminder for time spent in InstaAI.", ["Off", "15 minutes", "30 minutes", "1 hour", "2 hours"]],
    ["InstaAI for tablets", "tablet", Tablet, "info", "InstaAI adapts its layout to your screen size. Open the app on a tablet to use the larger layout."],
  ] },
  { title: "Subscriptions", items: [
    ["Meta One", "metaOne", CircleHelp, "info", "Subscriptions are not available in this InstaAI build."],
    ["InstaAI Plus", "instaPlus", Star, "info", "InstaAI Plus is not available in this build."],
  ] },
  { title: "Your insights and tools", items: [
    ["Professional dashboard", "dashboard", ChartNoAxesColumn, "info", "Your account overview and post totals are available on your profile."],
    ["Profile type and tools", "privateAccount", SlidersHorizontal, "toggle", "Private account limits who can see your posts. Your privacy preference is saved to your account."],
    ["Ads payments", "adsPayments", CreditCard, "info", "There are no ad campaigns or payment methods connected to this account."],
  ] },
  { title: "Who can see your content", items: [
    ["Profile privacy", "privateAccount", LockKeyhole, "toggle", "When enabled, your account is private and your posts are hidden from people who do not follow you.", null, "Private", "Public"],
    ["Close Friends", "closeFriends", Star, "textarea", "Enter usernames separated by commas. This list is saved privately to your account."],
    ["Crossposting", "crossposting", MonitorSmartphone, "toggle", "Allow your posts to be shared to connected services. No external service is connected yet."],
    ["Blocked", "blockedUsers", ShieldBan, "textarea", "Manage blocked usernames. Enter one username per line; blocked accounts are filtered from your feed."],
    ["Story, live and location", "storyPrivacy", Eye, "select", "Choose who can view your stories.", ["Everyone", "Followers", "Close Friends"]],
    ["Activity in Friends feed", "friendsActivity", Users, "toggle", "Control whether your likes and comments are shown in friends activity."],
  ] },
  { title: "How others can interact with you", items: [
    ["Messages and story replies", "messageReplies", MessageCircle, "select", "Choose who can reply to your stories and send message requests.", ["Everyone", "People you follow", "Off"]],
    ["Tags and mentions", "tagsMentions", UserRoundPlus, "select", "Choose who can mention or tag you.", ["Everyone", "People you follow", "Off"]],
    ["Comments", "commentsSetting", MessageCircle, "toggle", "Allow comments on your posts."],
    ["Sharing and reuse", "sharingReuse", RotateCcw, "toggle", "Allow people to share or reuse your public posts."],
    ["Restricted", "restrictedUsers", Shield, "textarea", "Enter restricted usernames, one per line. This list is saved to your account."],
    ["Limit interactions", "limitInteractions", Activity, "select", "Limit interactions from accounts outside your audience.", ["Off", "New followers", "Accounts that do not follow you"]],
    ["Hidden Words", "hiddenWords", FileText, "textarea", "Add words or phrases separated by commas. Matching words are saved as your content filter."],
    ["Follow and invite friends", "inviteFriends", UserRoundPlus, "info", "Find people to follow from Explore. Contact importing is not enabled in this build."],
  ] },
  { title: "What you see", items: [
    ["Favorites", "favorites", Star, "textarea", "Enter usernames separated by commas to mark favorite accounts."],
    ["Muted", "mutedUsers", Bell, "textarea", "Enter usernames to mute, one per line."],
    ["Content preferences", "contentPreferences", SlidersHorizontal, "select", "Choose the kind of content you prefer to see.", ["Balanced", "See less sensitive content", "See more content"]],
    ["Like and share counts", "hideLikeCount", Heart, "toggle", "Hide like and share counts while browsing."],
  ] },
  { title: "Your app and media", items: [
    ["Theme", "theme", MonitorSmartphone, "select", "Choose the appearance you prefer.", ["Dark", "Light"]],
    ["Device permissions", "devicePermissions", MonitorSmartphone, "info", "Browser permissions such as camera, microphone, and notifications are managed in your browser settings."],
    ["Archiving and downloading", "mediaQuality", Download, "select", "Choose the image quality used for uploads and downloads.", ["Standard", "High quality", "Data saver"]],
    ["Accessibility", "accessibilityCaptions", Accessibility, "toggle", "Enable accessibility captions and labels where available."],
    ["Language and translations", "appLanguage", Languages, "select", "Choose the display language.", ["English", "తెలుగు", "हिन्दी"]],
    ["Data usage and media quality", "autoplayVideos", Wifi, "toggle", "Allow videos to autoplay when available."],
    ["App website permissions", "websitePermissions", Globe2, "info", "Manage site permissions in your browser's address bar or site settings."],
  ] },
  { title: "Your orders and fundraisers", items: [
    ["Orders and payments", "ordersPayments", Wallet, "info", "No orders or payment methods are associated with this account."],
  ] },
  { title: "More info and support", items: [
    ["Help", "help", CircleHelp, "info", "For help using InstaAI, contact your app administrator."],
    ["Meta AI support assistant", "aiSupport", Sparkles, "navigate", "Open the AI assistant for help.", "/ai"],
    ["Privacy Center", "privacyCenter", Shield, "info", "Your privacy controls are available in the sections above."],
    ["Profile status", "profileStatus", User, "info", "Your profile is active. Account status checks will appear here when supported."],
    ["About", "about", Info, "info", "InstaAI · Social space for your community."],
  ] },
  { title: "Also from InstaAI", items: [
    ["InstaAI AI", "ai", Sparkles, "navigate", "Open the InstaAI assistant.", "/ai", "Get answers, advice and generate ideas"],
    ["Threads", "threads", MessageCircle, "info", "Threads integration is not available in this build.", null, "Share ideas and join conversations"],
    ["Edits", "edits", SlidersHorizontal, "navigate", "Open the post creator to edit and publish a photo.", "/create", "Create and share posts"],
    ["More from InstaAI", "more", MoreHorizontal, "info", "More InstaAI features will appear here as they become available."],
  ] },
];

function Settings() {
  const { dark, setTheme } = useTheme();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState({});
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const optionValues = preferences.appOptions || {};

  useEffect(() => {
    api.get("/users/me/settings").then((response) => {
      const savedPreferences = response.data?.preferences || {};
      if (savedPreferences.appOptions?.theme?.toLowerCase() === "pink") {
        savedPreferences.appOptions = { ...savedPreferences.appOptions, theme: "Light" };
      }
      setPreferences(savedPreferences);
      if (savedPreferences.appOptions?.theme) setTheme(savedPreferences.appOptions.theme.toLowerCase());
    }).catch(() => setMessage("Could not load saved settings.")).finally(() => setLoading(false));
  }, []);

  const openOption = (item) => {
    setSelected(item);
    const [, key, , kind] = item;
    const value = key === "privateAccount" || key === "hideLikeCount" || key === "hiddenWords" || key === "blockedUsers" || key === "appLanguage" || key === "mediaQuality" || key === "accessibilityCaptions" || key === "autoplayVideos" || key === "likeNotifications" || key === "commentNotifications"
      ? preferences[key]
      : optionValues[key];
    if (kind === "textarea" && Array.isArray(value)) setDraft(value.join(key === "closeFriends" || key === "favorites" ? ", " : "\n"));
    else setDraft(key === "theme" && String(value).toLowerCase() === "pink" ? "Light" : value == null ? "" : String(value));
    setMessage("");
  };

  const persist = async (item, value) => {
    const [, key] = item;
    const isExisting = ["privateAccount", "hideLikeCount", "hiddenWords", "blockedUsers", "appLanguage", "mediaQuality", "accessibilityCaptions", "autoplayVideos", "likeNotifications", "commentNotifications"].includes(key);
    const patch = isExisting ? { [key]: value } : { appOptions: { ...optionValues, [key]: value } };
    setSaving(true);
    setMessage("");
    try {
      const response = await api.put("/users/me/settings", patch);
      setPreferences(response.data?.preferences || { ...preferences, ...patch });
      if (key === "theme") setTheme(value.toLowerCase());
      setMessage("Saved to your account.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save this setting. Try again.");
    } finally { setSaving(false); }
  };

  const currentValue = useMemo(() => {
    if (!selected) return undefined;
    const [, key] = selected;
    const isExisting = ["privateAccount", "hideLikeCount", "hiddenWords", "blockedUsers", "appLanguage", "mediaQuality", "accessibilityCaptions", "autoplayVideos", "likeNotifications", "commentNotifications"].includes(key);
    return isExisting ? preferences[key] : optionValues[key];
  }, [selected, preferences, optionValues]);

  const handleLogout = () => { logout(); navigate("/login", { replace: true }); };
  const saveDraft = () => {
    const [, key, , kind] = selected;
    let value = draft;
    if (kind === "textarea" && ["blockedUsers", "restrictedUsers", "mutedUsers"].includes(key)) value = draft.split(/[\n,]/).map((entry) => entry.trim().replace(/^@/, "")).filter(Boolean);
    persist(selected, value);
  };

  return <div className="page-shell settings-page settings-redesign">
    <header className="page-heading settings-top-heading"><button type="button" className="settings-back" onClick={() => selected ? setSelected(null) : navigate(-1)} aria-label={selected ? "Back to settings" : "Go back"}><ArrowLeft size={21} /></button><div><span className="home-eyebrow">PREFERENCES</span><h1>{selected ? selected[0] : "Settings and activity"}</h1><p>{selected ? selected[4] : "Manage your InstaAI account and experience."}</p></div></header>
    {loading ? <div className="page-panel settings-loading">Loading your settings…</div> : selected ? <section className="page-panel settings-detail">
      {selected[3] === "toggle" && <div className="settings-toggle-detail"><div><strong>{selected[0]}</strong><p>{selected[4]}</p></div><button type="button" role="switch" aria-checked={Boolean(currentValue)} className={`settings-switch ${currentValue ? "on" : ""}`} onClick={() => persist(selected, !currentValue)} disabled={saving}><span /></button></div>}
      {selected[3] === "select" && <label className="settings-field"><span>{selected[4]}</span><select value={draft || selected[5]?.[0] || ""} onChange={(event) => { setDraft(event.target.value); persist(selected, event.target.value); }} disabled={saving}>{selected[5].map((value) => <option key={value}>{value}</option>)}</select></label>}
      {selected[3] === "textarea" && <div className="settings-field"><label htmlFor="settings-list-value">{selected[4]}</label><textarea id="settings-list-value" value={draft} onChange={(event) => setDraft(event.target.value)} rows={5} placeholder="Add usernames or words…" /><button className="primary-btn" type="button" disabled={saving} onClick={saveDraft}>{saving ? "Saving…" : "Save changes"}</button></div>}
      {selected[3] === "info" && <div className="settings-info-detail"><Info size={23} /><p>{selected[4]}</p>{selected[1] === "saved" && <button type="button" className="primary-btn" onClick={() => navigate("/profile")}>Open profile</button>}{selected[1] === "notifications" && <div className="settings-subtoggles">{[["likeNotifications","Like notifications"],["commentNotifications","Comment notifications"]].map(([key,label]) => <label key={key}><span>{label}</span><input type="checkbox" checked={preferences[key] !== false} onChange={(event) => persist([label,key,null,"toggle"], event.target.checked)} /></label>)}</div>}</div>}
      {selected[3] === "navigate" && <div className="settings-info-detail"><p>{selected[4]}</p><button className="primary-btn" type="button" onClick={() => navigate(selected[5])}>Open</button></div>}
      {message && <p className="settings-save-message" role="status">{message}</p>}
    </section> : <>
      {sections.map((section) => <section className="settings-group" key={section.title}><h2>{section.title}</h2>{section.items.map((item) => { const [label,key,Icon,kind] = item; const onText = item[6]; const offText = item[7]; let summary = ""; if (key === "privateAccount") summary = preferences.privateAccount ? "Private" : "Public"; else if (key === "blockedUsers") summary = `${preferences.blockedUsers?.length || 0}`; else if (key === "restrictedUsers") summary = `${optionValues.restrictedUsers?.length || 0}`; else if (key === "closeFriends") summary = `${String(optionValues.closeFriends || "").split(",").filter(Boolean).length}`; else if (key === "metaOne" || key === "instaPlus") summary = "Not subscribed"; else if (key === "limitInteractions") summary = optionValues.limitInteractions || "Off"; else if (kind === "toggle") summary = (preferences[key] ?? optionValues[key]) ? onText || "On" : offText || ""; else if (kind === "select") summary = optionValues[key] || preferences[key] || ""; return <button type="button" className="settings-option" key={key} onClick={() => kind === "navigate" ? navigate(item[5]) : openOption(item)}><Icon size={25} strokeWidth={1.8} /><span>{label}{item[6] && kind !== "toggle" && <small>{item[6]}</small>}</span>{summary && <em>{summary}</em>}<ChevronRight size={19} className="settings-chevron" /></button>; })}</section>)}
      <section className="settings-group login-group"><h2>Login</h2><button type="button" className="settings-text-action" onClick={() => navigate("/login?addProfile=1")}>Add profile</button><button type="button" className="settings-text-action logout-text" onClick={handleLogout}><LogOut size={19} />Log out</button></section>
    </>}
    {message && !selected && <p className="settings-save-message" role="status">{message}</p>}
  </div>;
}

export default Settings;
