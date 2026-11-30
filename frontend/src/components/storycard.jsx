function StoryCard({ story }) {
  return (
    <div className="story-card">
      <img src={story.image} alt={story.name} />
      <span>{story.name}</span>
    </div>
  );
}

export default StoryCard;