import { useState } from "react";

function CreatePost() {
  const [image, setImage] = useState("");
  const [caption, setCaption] = useState("");

  return (
    <div className="card form-card">
      <h1>Create New Post</h1>

      <form onSubmit={(e) => {
        e.preventDefault();
        alert("Demo post submitted. Backend upload will be added later.");
      }}>
        <label>Image URL</label>
        <input value={image} onChange={(e) => setImage(e.target.value)}
          placeholder="Paste image URL" />

        <label>Caption</label>
        <textarea value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a caption..." />

        {image && <img className="preview-image" src={image} alt="Preview" />}

        <button className="primary-btn">Share Post</button>
      </form>
    </div>
  );
}

export default CreatePost;