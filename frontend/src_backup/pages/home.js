import { useState } from "react";
import PostCard from "../components/postcard";
import StoryCard from "../components/storycard";

const stories = [
  { name: "Uday", image: "https://i.pravatar.cc/100?img=12" },
  { name: "Rahul", image: "https://i.pravatar.cc/100?img=13" },
  { name: "Priya", image: "https://i.pravatar.cc/100?img=47" },
  { name: "Sandeep", image: "https://i.pravatar.cc/100?img=15" },
];

const posts = [
  {
    id: 1,
    username: "Travel Explorer",
    avatar: "https://i.pravatar.cc/100?img=20",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
    caption: "Explore the beautiful world!",
    likes: 120,
  },
  {
    id: 2,
    username: "Nature Lover",
    avatar: "https://i.pravatar.cc/100?img=25",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",
    caption: "Nature is always beautiful.",
    likes: 250,
  },
];

function Home() {
  const [feed] = useState(posts);

  return (
    <div className="home-page">
      <h1>Welcome to InstaAI ✨</h1>
      <p>Connect with your community.</p>

      <h3 className="section-heading">Stories</h3>
      <div className="stories-container">
        {stories.map((story) => (
          <StoryCard key={story.name} story={story} />
        ))}
      </div>

      <h3 className="section-heading">Your Feed</h3>
      <div className="feed-container">
        {feed.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}

export default Home;