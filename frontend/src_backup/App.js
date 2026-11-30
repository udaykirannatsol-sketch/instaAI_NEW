
import { useState } from "react";
import api from "./services/api";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("instaAI_user") || "null")
  );
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.post("/auth/login", {
          email: form.email,
          password: form.password
        });

        localStorage.setItem(
          "instaAI_token",
          response.data.token
        );

        localStorage.setItem(
          "instaAI_user",
          JSON.stringify(response.data.user)
        );

        setUser(response.data.user);
        setMessage("Login Successful!");
      } else {
        const response = await api.post("/auth/register", {
          username: form.username,
          email: form.email,
          password: form.password
        });

        setMessage(response.data.message + " Please Login.");
        setIsLogin(true);
        setForm({
          username: "",
          email: form.email,
          password: ""
        });
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Server connection failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("instaAI_token");
    localStorage.removeItem("instaAI_user");
    setUser(null);
    setForm({ username: "", email: "", password: "" });
    setMessage("Logged out successfully.");
  };

  if (user) {
    return (
      <div className="dashboard">
        <nav className="navbar">
          <h2>InstaAI</h2>
          <button onClick={handleLogout}>Logout</button>
        </nav>

        <div className="welcome-card">
          <div className="avatar">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <h1>Welcome, {user.username}!</h1>
          <p>{user.email}</p>
          <span className="status">Account Connected</span>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <h1>InstaAI</h1>
        <h2>Connect. Share. Discover.</h2>
        <p>
          Your social world with AI intelligence.
          Share moments and explore new ideas.
        </p>
      </div>

      <div className="auth-card">
        <h1>{isLogin ? "Welcome Back!" : "Create Account"}</h1>
        <p className="subtitle">
          {isLogin
            ? "Login to continue to InstaAI"
            : "Join the InstaAI community"}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password (minimum 8 characters)"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <p className="switch">
          {isLogin ? "Don't have an account?" : "Already registered?"}
          <span onClick={() => {
            setIsLogin(!isLogin);
            setMessage("");
          }}>
            {isLogin ? " Sign Up" : " Login"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default App;
