
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authcontext";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import api from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const auth = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const data = response.data;

      if (!data?.success || !data?.token || !data?.user) {
        setError(data?.message || "Invalid login response.");
        return;
      }

      // Save authentication token
      localStorage.setItem("instaAI_token", data.token);

      // Pass email string to AuthContext
      if (typeof auth.login !== "function") {
        throw new Error("AuthContext login function not found.");
      }

      const userEmail =
        typeof data.user.email === "string"
          ? data.user.email
          : email.trim().toLowerCase();

      auth.login({ ...data.user, email: userEmail });

      navigate("/", { replace: true });

    } catch (err) {
      console.error("Login Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="login-icon">
        <Sparkles size={25} />
      </div>

      <h1>Welcome Back!</h1>
      <p>Login to your InstaAI account</p>

      <form onSubmit={handleLogin}>
        <label htmlFor="email">Email Address</label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          required
        />

        <label htmlFor="password">Password</label>

        <div className="password-wrapper">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="primary-btn"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login to InstaAI"}
        </button>
      </form>

      <p className="auth-switch">
        Don't have an account?{" "}
        <Link to="/register">Create Account</Link>
      </p>
    </div>
  );
}

export default Login;
