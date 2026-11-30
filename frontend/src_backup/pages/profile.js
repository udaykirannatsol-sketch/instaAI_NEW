import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Profile() {
  const { user } = useAuth();

  return (
    <div className="card profile-card">
      <img src="https://i.pravatar.cc/150?img=12" alt="Profile"
        className="profile-image" />

      <h1>{user?.name || "InstaAI User"}</h1>
      <p>{user?.email}</p>
      <p>Welcome to my InstaAI profile!</p>

      <div className="profile-stats">
        <span><b>0</b> Posts</span>
        <span><b>0</b> Followers</span>
        <span><b>0</b> Following</span>
      </div>

      <Link to="/edit-profile">
        <button className="primary-btn">Edit Profile</button>
      </Link>
    </div>
  );
}

export default Profile;