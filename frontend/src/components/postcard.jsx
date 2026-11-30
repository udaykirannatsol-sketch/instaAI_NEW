import { useState } from "react";
import { Heart, MessageCircle, Send, Bookmark } from "lucide-react";

function PostCard({ post }) {
  const [liked, setLiked] = useState(false);
  const [comment, setComment] = useState("");

  return (
    <article className="post-card">
      <div className="post-header">
        <img src={post.avatar} alt="" />
        <strong>{post.username}</strong>
      </div>

      <img className="post-image" src={post.image} alt="Post" />

      <div className="post-actions">
        <button onClick={() => setLiked(!liked)}>
          <Heart color={liked ? "#ff4d79" : "white"}
            fill={liked ? "#ff4d79" : "none"} />
        </button>
        <MessageCircle />
        <Send />
        <Bookmark style={{ marginLeft: "auto" }} />
      </div>

      <p>{post.likes + (liked ? 1 : 0)} likes</p>
      <p>{post.username}: {post.caption}</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (comment.trim()) {
            alert("Demo comment: " + comment);
            setComment("");
          }
        }}
      >
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment..."
        />
      </form>
    </article>
  );
}

export default PostCard;