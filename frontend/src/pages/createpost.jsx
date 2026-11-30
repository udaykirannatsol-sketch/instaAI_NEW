import { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";

const acceptedMedia = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,video/mp4,video/webm,video/quicktime";

function CreatePost() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const createType = searchParams.get("type");
  const isVideoFlow = createType === "reel" || createType === "edits";
  const flowTitle = createType === "reel" ? "Create a reel" : createType === "edits" ? "Create with Edits" : createType === "instants" ? "Create an instant" : "Create a post";
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    setStatus(null);
    if (!acceptedMedia.split(",").includes(selected.type)) {
      setStatus({ type: "error", text: "Choose a supported photo or video file." });
      event.target.value = "";
      return;
    }
    if (isVideoFlow && !selected.type.startsWith("video/")) {
      setStatus({ type: "error", text: "Choose a video file for this creation." });
      event.target.value = "";
      return;
    }
    if (selected.size > 100 * 1024 * 1024) {
      setStatus({ type: "error", text: "The file must be smaller than 100 MB." });
      event.target.value = "";
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setStatus({ type: "error", text: "Choose a photo or video to share." });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("caption", caption);

    try {
      setSubmitting(true);
      setStatus(null);
      await api.post("/posts", formData);
      navigate("/");
    } catch (error) {
      const message = error.response?.data?.message
        || (error.response?.status === 401 ? "Your session expired. Please sign in again." : "Can't reach the backend. Make sure it is running, then try again.");
      setStatus({ type: "error", text: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell create-page">
      <header className="page-heading">
        <div><span className="home-eyebrow">SHARE A MOMENT</span><h1>{flowTitle}</h1><p>{isVideoFlow ? "Choose a video, preview it, add a caption, and share." : "Add a photo or video and tell your story."}</p></div>
      </header>
      <section className="page-panel form-card create-post-panel">
        <form onSubmit={handleSubmit}>
          <input
            ref={fileInputRef}
            className="media-file-input"
            type="file"
            accept={acceptedMedia}
            onChange={handleFileChange}
            aria-label="Choose a photo or video"
          />

          {previewUrl ? (
            <div className="media-preview-wrap">
              {file.type.startsWith("video/")
                ? <video className="media-preview" src={previewUrl} controls />
                : <img className="media-preview" src={previewUrl} alt="Selected post preview" />}
              <button className="remove-media-button" type="button" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }} aria-label="Remove selected media">
                <X size={17} />
              </button>
              <button className="change-media-button" type="button" onClick={() => fileInputRef.current?.click()}>Change media</button>
            </div>
          ) : (
            <button className="media-picker" type="button" onClick={() => fileInputRef.current?.click()}>
              <span className="media-picker-icon"><Plus size={23} /></span>
              <ImagePlus size={26} className="media-picker-image-icon" />
              <strong>Select from gallery</strong>
              <span>{isVideoFlow ? "Choose a video from your device" : "Choose a photo or video from your device"}</span>
              <small>JPG, PNG, WebP, GIF, MP4, WebM · up to 100 MB</small>
            </button>
          )}

          <label htmlFor="post-caption">Caption</label>
          <textarea id="post-caption" value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Write a caption..." maxLength={2200} />
          <div className="caption-footer"><span>Share what makes this moment special.</span><span>{caption.length}/2,200</span></div>

          {status && <p className={`post-status ${status.type}`} role="status">{status.text}</p>}
          {!file && <p className="post-status hint">Choose a photo or video above to enable sharing.</p>}
          <button className="primary-btn" type="submit" disabled={submitting || !file}>
            {submitting ? "Sharing…" : file ? (createType === "reel" ? "Share Reel" : createType === "edits" ? "Share video" : createType === "instants" ? "Share Instant" : "Share Post") : "Select media to continue"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default CreatePost;
