import { useState } from "react";

function CommentBox({ onAddComment }) {
  const [text, setText] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment?.(text);
    setText("");
  };

  return (
    <form onSubmit={submit} className="comment-box">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a comment..."
      />
      <button className="primary-btn">Send</button>
    </form>
  );
}

export default CommentBox;