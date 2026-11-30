import { useEffect, useRef, useState } from "react";
import { MessageCircle, Search, Smile, Send, LoaderCircle, Mic, Square, MoreVertical, Play, Pause, Volume2, VolumeX, Trash2, Paperclip, Camera, Reply, FileText, X } from "lucide-react";
import { useAuth } from "../context/authcontext";
import api from "../services/api";

const emojiOptions = ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🥹", "😊", "😍", "🥰", "😘", "😎", "🤔", "😭", "😡", "👍", "👎", "👏", "🙌", "🙏", "💪", "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "💕", "💯", "🔥", "✨", "🎉", "🥳", "🤝", "👋", "💐", "🌸", "☀️"];
const defaultQuickReplies = ["Hello! How can I help?", "Thank you!", "I’ll get back to you soon.", "Yes, that works for me.", "Could you share more details?"];

const parseAttachmentMessage = (messageText) => {
  if (typeof messageText !== "string" || !messageText.startsWith("ATTACHMENT:")) return null;
  try { return JSON.parse(messageText.slice("ATTACHMENT:".length)); }
  catch { return null; }
};

const formatAudioTime = (seconds) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const safeSeconds = Math.floor(seconds);
  return `${Math.floor(safeSeconds / 60)}:${String(safeSeconds % 60).padStart(2, "0")}`;
};
const waveformHeights = Array.from({ length: 32 }, (_, index) => 7 + ((index * 17 + index * index * 3) % 20));

function VoicePlayer({ src, canDelete, onDelete, deleting }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try { await audio.play(); setPlaying(true); }
      catch { setPlaying(false); }
    } else { audio.pause(); setPlaying(false); }
  };

  const seek = (event) => {
    const time = Number(event.target.value);
    if (audioRef.current) audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const progress = duration ? currentTime / duration : 0;

  return <div className={`dm-audio-player ${canDelete ? "outgoing" : "incoming"}`}>
    <audio ref={audioRef} src={src} preload="metadata" onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)} onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    <button className="dm-audio-play" type="button" onClick={togglePlayback} aria-label={playing ? "Pause voice message" : "Play voice message"}>{playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</button>
    <span className="dm-audio-time">{formatAudioTime(currentTime)}<small>{formatAudioTime(duration)}</small></span>
    <div className="dm-audio-waveform" aria-label="Voice message progress">
      {waveformHeights.map((height, index) => <span key={index} className={index / waveformHeights.length <= progress ? "played" : ""} style={{ height: `${height}px` }} />)}
      <input className="dm-audio-seek" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={seek} aria-label="Seek voice message" />
    </div>
    <button className="dm-audio-volume" type="button" onClick={() => { const audio = audioRef.current; if (audio) audio.muted = !audio.muted; setMuted((value) => !value); }} aria-label={muted ? "Unmute voice message" : "Mute voice message"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
    {canDelete && <div className="dm-audio-more-wrap"><button className="dm-audio-more" type="button" onClick={() => setShowMenu((open) => !open)} aria-label="Voice message options" aria-expanded={showMenu}><MoreVertical size={18} /></button>{showMenu && <div className="dm-audio-menu" role="menu"><button type="button" role="menuitem" disabled={deleting} onClick={() => { setShowMenu(false); onDelete(); }}><Trash2 size={15} />{deleting ? "Deleting…" : "Delete"}</button></div>}</div>}
  </div>;
}

function AttachmentMessage({ attachment }) {
  if (!attachment?.url) return <p>Attachment unavailable.</p>;
  if (attachment.mime?.startsWith("image/")) return <a className="dm-attachment-image" href={attachment.url} target="_blank" rel="noreferrer"><img src={attachment.url} alt={attachment.name || "Image attachment"} /></a>;
  if (attachment.mime?.startsWith("video/")) return <video className="dm-attachment-video" src={attachment.url} controls preload="metadata" />;
  if (attachment.mime?.startsWith("audio/")) return <audio className="dm-attachment-audio" src={attachment.url} controls preload="metadata" />;
  return <a className="dm-attachment-file" href={attachment.url} download={attachment.name || true}><FileText size={22} /><span><strong>{attachment.name || "File"}</strong><small>Open or download</small></span></a>;
}

function Messages() {
  const { user } = useAuth();
  const quickReplyStorageKey = `instaAI_quick_replies_${user?.id || "me"}`;
  const [contacts, setContacts] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [quickReplyText, setQuickReplyText] = useState("");
  const [quickReplies, setQuickReplies] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`instaAI_quick_replies_${user?.id || "me"}`) || "null") || defaultQuickReplies; }
    catch { return defaultQuickReplies; }
  });
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceSending, setVoiceSending] = useState(false);
  const [attachmentSending, setAttachmentSending] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [deletingVoiceId, setDeletingVoiceId] = useState("");
  const [status, setStatus] = useState("");
  const bottomRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const recordingLimitRef = useRef(null);
  const recordingRecipientRef = useRef("");
  const voiceChunksRef = useRef([]);
  const voiceHoldTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.get("/users").then(({ data }) => {
      if (!active) return;
      const list = data?.users || [];
      setContacts(list);
      setSelectedUserId((current) => current || String(list[0]?.id || ""));
    }).catch((error) => {
      if (active) setStatus(error.response?.data?.message || "Could not load people to message.");
    }).finally(() => { if (active) setLoadingContacts(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedUserId) { setMessages([]); return undefined; }
    let active = true;
    setLoadingMessages(true);
    setStatus("");
    api.get(`/chat/${encodeURIComponent(selectedUserId)}`).then(({ data }) => {
      if (active) setMessages(data?.messages || []);
    }).catch((error) => {
      if (active) { setMessages([]); setStatus(error.response?.data?.message || "Could not load this conversation."); }
    }).finally(() => { if (active) setLoadingMessages(false); });
    return () => { active = false; };
  }, [selectedUserId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { localStorage.setItem(quickReplyStorageKey, JSON.stringify(quickReplies)); }, [quickReplyStorageKey, quickReplies]);

  useEffect(() => () => {
    if (voiceHoldTimerRef.current) window.clearTimeout(voiceHoldTimerRef.current);
    if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
    if (recordingLimitRef.current) window.clearTimeout(recordingLimitRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const selectedUser = contacts.find((contact) => String(contact.id) === String(selectedUserId));
  const filteredContacts = contacts.filter((contact) => `${contact.name || ""} ${contact.username || ""}`.toLowerCase().includes(search.trim().toLowerCase()));

  const sendMessage = async (event) => {
    event.preventDefault();
    const cleanMessage = message.trim();
    if (!cleanMessage || !selectedUserId || sending) return;
    setSending(true);
    setStatus("");
    try {
      const { data } = await api.post("/chat", { receiver_id: selectedUserId, message: cleanMessage });
      setMessages((current) => [...current, data.message]);
      setMessage("");
      setShowEmojiPicker(false);
    } catch (error) {
      setStatus(error.response?.data?.message || "Message could not be sent. Please try again.");
    } finally { setSending(false); }
  };

  const chooseEmoji = (emoji) => {
    setMessage((current) => `${current}${emoji}`);
  };

  const sendAttachment = async (file, inputRef) => {
    if (!file || !selectedUserId) return;
    if (file.size > 25 * 1024 * 1024) {
      setStatus("Attachments must be smaller than 25 MB.");
      if (inputRef?.current) inputRef.current.value = "";
      return;
    }
    setAttachmentSending(true);
    setStatus("");
    try {
      const formData = new FormData();
      formData.append("receiver_id", selectedUserId);
      formData.append("file", file);
      const { data } = await api.post("/chat/attachment", formData);
      setMessages((current) => [...current, data.message]);
    } catch (error) {
      setStatus(error.response?.data?.message || "Attachment could not be sent.");
    } finally {
      setAttachmentSending(false);
      if (inputRef?.current) inputRef.current.value = "";
    }
  };

  const addQuickReply = (event) => {
    event.preventDefault();
    const newReply = quickReplyText.trim();
    if (!newReply) return;
    setQuickReplies((current) => current.includes(newReply) ? current : [...current, newReply].slice(-20));
    setQuickReplyText("");
  };

  const startVoiceRecording = async () => {
    if (!window.isSecureContext) {
      setStatus("Microphone recording requires HTTPS or localhost. Open the app securely and try again.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("Voice recording is not supported in this browser.");
      return;
    }
    try {
      setStatus("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]
        .find((type) => MediaRecorder.isTypeSupported?.(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      recordingRecipientRef.current = selectedUserId;
      voiceChunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data?.size) voiceChunksRef.current.push(event.data); };
      recorder.onerror = () => setStatus("Recording failed. Please try again.");
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
        if (recordingLimitRef.current) window.clearTimeout(recordingLimitRef.current);
        recordingLimitRef.current = null;
        setRecording(false);
        const audioBlob = new Blob(voiceChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (!audioBlob.size) { setStatus("No audio was captured. Please try again."); return; }
        if (audioBlob.size > 10 * 1024 * 1024) { setStatus("Voice messages must be shorter than 10 MB. Record a shorter clip."); return; }
        const extension = audioBlob.type.includes("mp4") ? "m4a" : audioBlob.type.includes("ogg") ? "ogg" : "webm";
        const formData = new FormData();
        formData.append("receiver_id", recordingRecipientRef.current);
        formData.append("voice", new File([audioBlob], `voice-message.${extension}`, { type: audioBlob.type || "audio/webm" }));
        setVoiceSending(true);
        setStatus("");
        try {
          const { data } = await api.post("/chat/voice", formData);
          setMessages((current) => [...current, data.message]);
        } catch (error) {
          setStatus(error.response?.data?.message || "Voice message could not be sent.");
        } finally { setVoiceSending(false); }
      };
      recorder.start();
      setRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = window.setInterval(() => setRecordingSeconds((seconds) => seconds + 1), 1000);
      recordingLimitRef.current = window.setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 120000);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStatus(error.name === "NotAllowedError" ? "Allow microphone access to record a voice message." : "Could not start recording. Check your microphone and try again.");
    }
  };

  const stopVoiceRecording = () => {
    if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
    recordingTimerRef.current = null;
    if (recordingLimitRef.current) window.clearTimeout(recordingLimitRef.current);
    recordingLimitRef.current = null;
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const cancelVoiceHold = () => {
    if (voiceHoldTimerRef.current) window.clearTimeout(voiceHoldTimerRef.current);
    voiceHoldTimerRef.current = null;
  };

  const deleteVoiceMessage = async (item) => {
    if (deletingVoiceId) return;
    setDeletingVoiceId(String(item.id));
    try {
      await api.delete(`/chat/message/${encodeURIComponent(item.id)}`);
      setMessages((current) => current.filter((entry) => String(entry.id) !== String(item.id)));
    } catch (error) {
      setStatus(error.response?.data?.message || "Could not delete this voice message.");
    } finally { setDeletingVoiceId(""); }
  };

  const beginVoiceHold = (item) => {
    cancelVoiceHold();
    voiceHoldTimerRef.current = window.setTimeout(() => {
      voiceHoldTimerRef.current = null;
      deleteVoiceMessage(item);
    }, 650);
  };

  return (
    <div className="page-shell messages-page dm-page">
      <header className="page-heading"><div><span className="home-eyebrow">YOUR INBOX</span><h1>Messages</h1><p>Choose a person and keep the conversation going.</p></div></header>
      <section className="dm-layout">
        <aside className="dm-contact-panel" aria-label="People">
          <label className="dm-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people" /></label>
          <div className="dm-contact-list">
            {loadingContacts && <p className="dm-muted">Loading people…</p>}
            {!loadingContacts && filteredContacts.map((contact) => (
              <button type="button" key={contact.id} className={`dm-contact ${String(contact.id) === String(selectedUserId) ? "selected" : ""}`} onClick={() => setSelectedUserId(String(contact.id))}>
                <img src={contact.avatar_url || `https://i.pravatar.cc/100?u=${encodeURIComponent(contact.username || contact.id)}`} alt="" />
                <span><strong>{contact.name || contact.username}</strong><small>@{contact.username || "user"}</small></span>
              </button>
            ))}
            {!loadingContacts && !filteredContacts.length && <p className="dm-muted">No people found.</p>}
          </div>
        </aside>

        <section className="dm-conversation" aria-label={selectedUser ? `Conversation with ${selectedUser.name || selectedUser.username}` : "Conversation"}>
          {selectedUser ? <>
            <header className="dm-conversation-header"><img src={selectedUser.avatar_url || `https://i.pravatar.cc/100?u=${encodeURIComponent(selectedUser.username || selectedUser.id)}`} alt="" /><div><strong>{selectedUser.name || selectedUser.username}</strong><small>@{selectedUser.username || "user"}</small></div></header>
            <div className="dm-message-list" aria-live="polite">
              {loadingMessages ? <div className="dm-loading"><LoaderCircle size={20} /> Loading conversation…</div> : messages.length ? messages.map((item) => {
                const ownMessage = String(item.sender_id) === String(user?.id);
                const isVoice = typeof item.message === "string" && item.message.startsWith("VOICE:");
                const attachment = parseAttachmentMessage(item.message);
                return <div key={item.id} className={`dm-message-row ${ownMessage ? "own" : ""}`}>{isVoice ? <div className={`dm-voice-card ${deletingVoiceId === String(item.id) ? "deleting" : ""}`} onPointerDown={ownMessage ? (event) => { if (event.button === 0) beginVoiceHold(item); } : undefined} onPointerUp={ownMessage ? cancelVoiceHold : undefined} onPointerLeave={ownMessage ? cancelVoiceHold : undefined} onPointerCancel={ownMessage ? cancelVoiceHold : undefined} onContextMenu={ownMessage ? (event) => event.preventDefault() : undefined} aria-label={ownMessage ? "Your voice message. Hold to delete." : "Voice message"} aria-busy={deletingVoiceId === String(item.id)}><VoicePlayer src={item.message.slice("VOICE:".length)} canDelete={ownMessage} deleting={deletingVoiceId === String(item.id)} onDelete={() => deleteVoiceMessage(item)} /></div> : attachment ? <AttachmentMessage attachment={attachment} /> : <p>{item.message}</p>}</div>;
              }) : <div className="dm-empty"><MessageCircle size={27} /><strong>Start a conversation</strong><span>Send a message or choose an emoji.</span></div>}
              <div ref={bottomRef} />
            </div>
            {status && <p className="dm-status" role="status">{status}</p>}
            <form className="dm-composer dm-composer-whatsapp" onSubmit={sendMessage}>
              <input ref={attachmentInputRef} className="dm-file-input" type="file" accept="image/*,video/*,audio/*,.pdf,.txt,.doc,.docx,.xls,.xlsx" onChange={(event) => sendAttachment(event.target.files?.[0], attachmentInputRef)} aria-label="Choose attachment" />
              <input ref={cameraInputRef} className="dm-file-input" type="file" accept="image/*" capture="environment" onChange={(event) => sendAttachment(event.target.files?.[0], cameraInputRef)} aria-label="Take or choose a photo" />
              {showQuickReplies && <div className="dm-quick-reply-panel" role="dialog" aria-label="My replies"><header><strong>My replies</strong><button type="button" onClick={() => setShowQuickReplies(false)} aria-label="Close replies"><X size={16} /></button></header><div className="dm-quick-reply-list">{quickReplies.map((reply, index) => <button type="button" key={`${reply}-${index}`} onClick={() => { setMessage((current) => current ? `${current} ${reply}` : reply); setShowQuickReplies(false); }}>{reply}</button>)}</div><div className="dm-add-reply"><input value={quickReplyText} onChange={(event) => setQuickReplyText(event.target.value)} placeholder="Add your own reply" maxLength={160} /><button type="button" onClick={addQuickReply} disabled={!quickReplyText.trim()}>Add</button></div></div>}
              {showEmojiPicker && <div className="dm-emoji-picker" role="group" aria-label="Choose an emoji">{emojiOptions.map((emoji, index) => <button type="button" key={`${emoji}-${index}`} onClick={() => chooseEmoji(emoji)} aria-label={`Add ${emoji}`}>{emoji}</button>)}</div>}
              <div className="dm-compose-input-row">{recording ? <span className="dm-recording-indicator"><i /> Recording {String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:{String(recordingSeconds % 60).padStart(2, "0")}</span> : <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Message" aria-label="Message" />}{message.trim() && <button className="dm-send-button" type="submit" disabled={sending || attachmentSending} aria-label="Send message">{sending ? <LoaderCircle size={19} className="dm-spin" /> : <Send size={19} />}</button>}</div>
              <div className="dm-compose-toolbar">
                <button className={`dm-quick-reply-toggle ${showQuickReplies ? "active" : ""}`} type="button" onClick={() => { setShowQuickReplies((open) => !open); setShowEmojiPicker(false); }} aria-expanded={showQuickReplies}><Reply size={16} />My reply</button>
                <span className="dm-toolbar-spacer" />
                <button className={`dm-emoji-toggle ${showEmojiPicker ? "active" : ""}`} type="button" onClick={() => { setShowEmojiPicker((open) => !open); setShowQuickReplies(false); }} aria-label="Choose emoji" aria-expanded={showEmojiPicker}><Smile size={21} /></button>
                <button className="dm-attachment-button" type="button" onClick={() => attachmentInputRef.current?.click()} disabled={attachmentSending} aria-label="Attach a file" title="Attach a file">{attachmentSending ? <LoaderCircle size={20} className="dm-spin" /> : <Paperclip size={21} />}</button>
                <button className="dm-camera-button" type="button" onClick={() => cameraInputRef.current?.click()} disabled={attachmentSending} aria-label="Open camera" title="Open camera"><Camera size={21} /></button>
                {!recording && !message.trim() && <button className={`dm-voice-button ${voiceSending ? "busy" : ""}`} type="button" onClick={voiceSending ? undefined : startVoiceRecording} disabled={voiceSending} aria-label="Record voice message" title="Record voice message">{voiceSending ? <LoaderCircle size={19} className="dm-spin" /> : <Mic size={21} />}</button>}
                {recording && <button className="dm-stop-recording" type="button" onClick={stopVoiceRecording} aria-label="Stop and send voice message"><Square size={16} fill="currentColor" /></button>}
              </div>
            </form>
          </> : <div className="dm-no-conversation"><MessageCircle size={34} /><h2>Your messages</h2><p>Select someone from the list to start chatting.</p></div>}
        </section>
      </section>
    </div>
  );
}

export default Messages;
