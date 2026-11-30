import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();

    if (password.length < 8) {
      alert("Password must contain at least 8 characters");
      return;
    }

    login(email);
    navigate("/");
  };

  return (
    <div className="auth-card">
      <h1>Create Account</h1>
      <p>Join the InstaAI community</p>

      <form onSubmit={handleRegister}>
        <label>Full Name</label>
        <input value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name" required />

        <label>Email</label>
        <input type="email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address" required />

        <label>Password</label>
        <input type="password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 8 characters" required />

        <button className="primary-btn">Create Account</button>
      </form>

      <p>Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}

export default Register;