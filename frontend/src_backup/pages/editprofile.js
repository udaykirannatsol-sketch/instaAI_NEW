import { useState } from "react";

function EditProfile() {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");

  return (
    <div className="card form-card">
      <h1>Edit Profile</h1>

      <form onSubmit={(e) => {
        e.preventDefault();
        alert("Demo: Profile form submitted");
      }}>
        <label>Full Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name" />

        <label>Bio</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)}
          placeholder="Write about yourself" />

        <button className="primary-btn">Save Changes</button>
      </form>
    </div>
  );
}

export default EditProfile;