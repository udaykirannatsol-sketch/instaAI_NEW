
import { Search, Sparkles, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="top-navbar">
      <h2
        className="navbar-logo"
        onClick={() => navigate("/")}
      >
        Insta<span>AI</span> ✦
      </h2>

      <div className="nav-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search InstaAI..."
        />
      </div>

      <div className="navbar-actions">
        <button
          className="navbar-icon-btn"
          onClick={() => navigate("/messages")}
          aria-label="Messages"
        >
          <MessageCircle size={20} />
        </button>

        <button
          className="navbar-ai-btn"
          onClick={() => navigate("/ai")}
        >
          <Sparkles size={18} />
          <span>AI Assistant</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
