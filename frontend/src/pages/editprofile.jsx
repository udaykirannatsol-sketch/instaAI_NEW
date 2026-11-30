import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authcontext";
import api from "../services/api";

function EditProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/users/me").then(({ data }) => {
      const profile = data?.user || user || {};
      setName(profile.name || ""); setUsername(profile.username || ""); setBio(profile.bio || "");
    }).catch(() => setStatus("Could not load your profile details."));
  }, [user]);

  const saveProfile = async (event) => {
    event.preventDefault(); setSaving(true); setStatus("");
    try {
      const { data } = await api.put("/users/me", { name, username, bio });
      updateUser?.(data.user); setStatus("Profile updated successfully.");
    } catch (error) { setStatus(error.response?.data?.message || "Could not update your profile."); }
    finally { setSaving(false); }
  };

  return (
    <div className="page-shell edit-profile-page">
      <header className="page-heading"><div><span className="home-eyebrow">YOUR ACCOUNT</span><h1>Edit profile</h1><p>Update how you appear to the community.</p></div></header>
      <section className="page-panel form-card">

      <form onSubmit={saveProfile}>
        <label htmlFor="profile-name">Full Name</label>
        <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required maxLength={100} />

        <label htmlFor="profile-username">Username</label>
        <input id="profile-username" value={username} onChange={(e) => setUsername(e.target.value.replace(/^@/, ""))} placeholder="Your username" required minLength={3} maxLength={50} />

        <label htmlFor="profile-bio">Bio</label>
        <textarea id="profile-bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Write about yourself" maxLength={500} />

        {status && <p role="status">{status}</p>}
        <div className="profile-edit-form-actions"><button className="primary-btn" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button><button type="button" onClick={() => navigate("/profile")}>Done</button></div>
      </form>
      </section>
    </div>
  );
}

export default EditProfile;
