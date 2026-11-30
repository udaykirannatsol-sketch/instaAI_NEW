
import React from "react";

export default function Reels() {
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Reels</h1>
        <p>Discover and enjoy short videos.</p>
      </div>

      <div className="reels-empty-state">
        <div className="reels-icon">▶</div>
        <h2>Reels Coming Soon</h2>
        <p>
          Your favorite short videos will appear here.
        </p>
      </div>
    </div>
  );
}
