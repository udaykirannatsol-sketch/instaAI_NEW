import { useEffect, useRef, useState } from "react";
import { Clock3, LoaderCircle, MessageSquarePlus, Plus, Search, Send, Sparkles, Trash2, X } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/authcontext";

const suggestions = [
  "Explain a topic in detail",
  "Help me plan something step by step",
  "Give me creative post ideas",
  "Help me understand some code",
];

const compressImage = async (file) => {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > 20 * 1024 * 1024) throw new Error("Choose an image smaller than 20 MB.");
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  let result;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.78 - attempt * 0.08));
    if (!blob) throw new Error("This image could not be prepared. Try another image.");
    result = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("This image could not be read."));
      reader.readAsDataURL(blob);
    });
    if (result.split(",")[1].length <= 1_800_000) break;
    scale *= 0.72;
  }
  bitmap.close();
  if (!result || result.split(",")[1].length > 2_000_000) throw new Error("This image is too large to send. Choose a smaller image.");
  return { id: `${Date.now()}-${Math.random()}`, name: file.name, preview: result, base64: result.split(",")[1] };
};

function FormattedReply({ text }) {
  const blocks = text.split(/\n\s*\n/).filter(Boolean);
  return <div className="ai-reply-content">{blocks.map((block, index) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("```") && trimmed.endsWith("```")) return <pre key={index}><code>{trimmed.replace(/^```[^\n]*\n?/, "").replace(/```$/, "")}</code></pre>;
    const lines = trimmed.split("\n");
    if (lines.every((line) => /^\s*[-*•]\s+/.test(line))) return <ul key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{line.replace(/^\s*[-*•]\s+/, "")}</li>)}</ul>;
    const heading = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (heading) return <h3 key={index}>{heading[1]}</h3>;
    return <p key={index}>{trimmed}</p>;
  })}</div>;
}

function AIChat() {
  const { user } = useAuth();
  const storageKey = `instaAI_aiRecent_${user?.id || user?.email || "guest"}`;
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [conversations, setConversations] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); }
    catch { return []; }
  });
  const [loading, setLoading] = useState(false);
  const [showRecent, setShowRecent] = useState(false);
  const [recentSearch, setRecentSearch] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const galleryRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, loading]);

  useEffect(() => {
    if (!currentChatId || !messages.length) return;
    const savedMessages = messages.slice(-24).map((item) => ({
      role: item.role,
      text: String(item.text || "").slice(0, 12000),
      ...(item.error ? { error: true } : {}),
      ...(item.attachments?.length ? { attachments: item.attachments.map(({ id, name }) => ({ id, name })) } : {}),
    }));
    const firstPrompt = messages.find((item) => item.role === "user")?.text || "New conversation";
    const lastText = messages[messages.length - 1]?.text || "";
    setConversations((previous) => [{
      id: currentChatId,
      title: firstPrompt.slice(0, 70),
      preview: lastText.slice(0, 120),
      updatedAt: new Date().toISOString(),
      messages: savedMessages,
    }, ...previous.filter((item) => item.id !== currentChatId)].slice(0, 20));
  }, [messages, currentChatId]);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(conversations)); }
    catch { /* Keep the current session usable if browser storage is full. */ }
  }, [storageKey, conversations]);

  const sendMessage = async (event, prompt = question) => {
    event?.preventDefault();
    const userQuestion = prompt.trim() || (attachments.length ? "Please describe these images." : "");
    if (!userQuestion || loading) return;
    const chatId = currentChatId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    if (!currentChatId) setCurrentChatId(chatId);
    const sentAttachments = attachments;
    const history = messages.filter((item) => !item.error).map((item) => {
      const images = item.attachments?.map((attachment) => attachment.base64).filter(Boolean) || [];
      return { role: item.role, content: item.text, ...(images.length ? { images } : {}) };
    });
    setMessages((previous) => [...previous, { role: "user", text: userQuestion, attachments: sentAttachments }]);
    setQuestion("");
    setLoading(true);
    try {
      const response = await api.post("/ai/chat", { message: userQuestion, history, images: sentAttachments.map((attachment) => attachment.base64) });
      const reply = response.data?.reply || response.data?.message;
      if (!response.data?.success || !reply) throw new Error(response.data?.message || "The assistant returned an empty answer.");
      setMessages((previous) => [...previous, { role: "assistant", text: reply }]);
      setAttachments([]);
      setAttachmentError("");
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Unable to connect to InstaAI.";
      setMessages((previous) => [...previous, { role: "assistant", text: `I couldn't get a response: ${errorMessage}`, error: true }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const chooseImages = async (event) => {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    setAttachmentError("");
    if (!files.length) return;
    if (attachments.length + files.length > 3) {
      setAttachmentError("You can attach up to 3 images per message.");
      return;
    }
    try {
      const selected = await Promise.all(files.map(compressImage));
      setAttachments((current) => [...current, ...selected]);
    } catch (error) {
      setAttachmentError(error.message || "Could not add this image.");
    }
  };

  const openConversation = (conversation) => {
    setCurrentChatId(conversation.id);
    setMessages(conversation.messages || []);
    setQuestion("");
    setAttachments([]);
    setAttachmentError("");
    setShowRecent(false);
  };

  const deleteConversation = (event, id) => {
    event.stopPropagation();
    setConversations((previous) => previous.filter((conversation) => conversation.id !== id));
    if (currentChatId === id) {
      setCurrentChatId(null);
      setMessages([]);
    }
  };

  return <div className="page-shell assistant-page assistant-redesign">
    <header className="assistant-header"><div className="assistant-brand"><span className="assistant-brand-icon"><Sparkles size={21} /></span><div><span className="home-eyebrow">YOUR AI CONVERSATION</span><h1>{currentChatId ? conversations.find((conversation) => conversation.id === currentChatId)?.title || "InstaAI Assistant" : "InstaAI Assistant"}</h1><p>Ask anything. Get clear answers, or ask for the full details.</p></div></div><div className="assistant-header-actions"><button className="assistant-new-chat" type="button" onClick={() => setShowRecent(true)}><Clock3 size={17} /><span>Recent</span>{conversations.length > 0 && <em>{conversations.length}</em>}</button><button className="assistant-new-chat" type="button" onClick={() => { setCurrentChatId(null); setMessages([]); setQuestion(""); setAttachments([]); setAttachmentError(""); inputRef.current?.focus(); }}><MessageSquarePlus size={17} /><span>New chat</span></button></div></header>

    <section className="page-panel ai-chat assistant-chat-panel">
      <div className="ai-messages assistant-transcript" aria-live="polite">
        {!messages.length && <div className="assistant-welcome"><span className="assistant-welcome-icon"><Sparkles size={28} /></span><h2>What can I help you with?</h2><p>Ask a question in Telugu or English. For a thorough answer, just say “explain in full detail.”</p><div className="assistant-suggestions">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => { setQuestion(suggestion); inputRef.current?.focus(); }}>{suggestion}<span>↗</span></button>)}</div></div>}
        {messages.map((msg, index) => <article className={`assistant-turn ${msg.role} ${msg.error ? "has-error" : ""}`} key={`${index}-${msg.role}`}><div className="assistant-avatar">{msg.role === "assistant" ? <Sparkles size={16} /> : "You"}</div><div className="assistant-turn-body"><span className="assistant-speaker">{msg.role === "user" ? "You" : "InstaAI"}</span>{msg.attachments?.length > 0 && <div className="assistant-message-images">{msg.attachments.map((attachment) => attachment.preview ? <img key={attachment.id} src={attachment.preview} alt={attachment.name} /> : <span className="assistant-history-attachment" key={attachment.id}>Image · {attachment.name}</span>)}</div>}{msg.role === "assistant" ? <FormattedReply text={msg.text} /> : <p className="assistant-user-text">{msg.text}</p>}</div></article>)}
        {loading && <article className="assistant-turn assistant"><div className="assistant-avatar"><Sparkles size={16} /></div><div className="assistant-turn-body"><span className="assistant-speaker">InstaAI</span><p className="assistant-thinking"><LoaderCircle size={16} className="ai-loader" /> Thinking through your question…</p></div></article>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="chat-form assistant-input-area">
        {attachments.length > 0 && <div className="assistant-attachment-strip" aria-label="Images selected to send">{attachments.map((attachment) => <div className="assistant-attachment-thumb" key={attachment.id}><img src={attachment.preview} alt={attachment.name} /><button type="button" onClick={() => setAttachments((current) => current.filter((item) => item.id !== attachment.id))} aria-label={`Remove ${attachment.name}`}><span>×</span></button></div>)}</div>}
        {attachmentError && <p className="assistant-attachment-error" role="alert">{attachmentError}</p>}
        <div className="assistant-input-wrap">
          <input ref={galleryRef} className="assistant-gallery-input" type="file" accept="image/*" multiple onChange={chooseImages} aria-label="Choose images from your gallery" />
          <button className="assistant-attach" type="button" onClick={() => galleryRef.current?.click()} aria-label="Choose images from gallery" title="Choose from gallery" disabled={loading}><Plus size={21} /></button>
          <textarea ref={inputRef} value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(event); } }} placeholder="Message InstaAI…" rows={1} disabled={loading} aria-label="Message InstaAI" />
          <button className="assistant-send" type="submit" disabled={loading || (!question.trim() && !attachments.length)} aria-label="Send message">{loading ? <LoaderCircle size={18} className="ai-loader" /> : <Send size={18} />}</button>
        </div>
        <small>Enter to send · Shift + Enter for a new line</small>
      </form>
    </section>
    {showRecent && <div className="assistant-recent-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowRecent(false); }}><aside className="assistant-recent-panel" role="dialog" aria-modal="true" aria-labelledby="assistant-recent-title"><header><div><span className="home-eyebrow">YOUR CONVERSATIONS</span><h2 id="assistant-recent-title">Recent</h2></div><button type="button" onClick={() => setShowRecent(false)} aria-label="Close recent history"><X size={19} /></button></header><label className="assistant-recent-search"><Search size={17} /><input value={recentSearch} onChange={(event) => setRecentSearch(event.target.value)} placeholder="Search recent chats" /></label><div className="assistant-recent-list">{conversations.filter((conversation) => `${conversation.title} ${conversation.preview}`.toLowerCase().includes(recentSearch.toLowerCase())).map((conversation) => <button type="button" className={`assistant-recent-item ${currentChatId === conversation.id ? "active" : ""}`} key={conversation.id} onClick={() => openConversation(conversation)}><span className="assistant-recent-item-icon"><Clock3 size={17} /></span><span className="assistant-recent-copy"><strong>{conversation.title || "Conversation"}</strong><small>{conversation.preview || "No messages"}</small><time>{new Date(conversation.updatedAt).toLocaleString()}</time></span><span className="assistant-recent-delete" role="button" tabIndex={0} aria-label={`Delete ${conversation.title}`} onClick={(event) => deleteConversation(event, conversation.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") deleteConversation(event, conversation.id); }}><Trash2 size={16} /></span></button>)}{!conversations.length && <div className="assistant-recent-empty"><Clock3 size={25} /><p>Your recent conversations will show here.</p></div>}{conversations.length > 0 && !conversations.some((conversation) => `${conversation.title} ${conversation.preview}`.toLowerCase().includes(recentSearch.toLowerCase())) && <div className="assistant-recent-empty"><p>No chats match that search.</p></div>}</div></aside></div>}
  </div>;
}

export default AIChat;
