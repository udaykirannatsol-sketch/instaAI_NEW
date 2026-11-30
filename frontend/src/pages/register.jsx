
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, UserPlus, Sparkles } from "lucide-react";
import api from "../services/api";
import "./register.css";

function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError("Username can contain only letters, numbers and underscores.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        password
      });

      if (response.data?.success === false) {
        throw new Error(response.data.message || "Registration failed.");
      }

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card register-card">

      <div className="register-icon">
        <Sparkles size={25} />
      </div>

      <span className="register-eyebrow">JOIN THE COMMUNITY</span>

      <h1>Create Account</h1>
      <p className="register-subtitle">
        Create your InstaAI account and start sharing.
      </p>

      {error && (
        <div className="register-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="register-message success-message">
          {success}
        </div>
      )}

      <form onSubmit={handleRegister} className="register-form">

        <div className="register-field">
          <label>Full Name</label>
          <div className="register-input-wrap">
            <User size={18} />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>
        </div>

        <div className="register-field">
          <label>Username</label>
          <div className="register-input-wrap">
            <UserPlus size={18} />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              minLength={3}
              required
            />
          </div>
        </div>

        <div className="register-field">
          <label>Email Address</label>
          <div className="register-input-wrap">
            <Mail size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
        </div>

        <div className="register-field">
          <label>Password</label>
          <div className="register-input-wrap">
            <Lock size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={8}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="register-submit"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Create Account"}
          {!loading && <Sparkles size={17} />}
        </button>

      </form>

      <div className="register-login-link">
        Already have an account?
        <Link to="/login"> Login</Link>
      </div>

    </div>
  );
}

export default Register;
