import { Search, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="top-navbar">
      <h2 onClick={() => navigate("/")}>InstaAI ✦</h2>

      <div className="nav-search">
        <Search size={18} />
        <input placeholder="Search InstaAI..." />
      </div>

      <button onClick={() => navigate("/ai-chat")}>
        <Sparkles size={18} /> AI Assistant
      </button>
    </header>
  );
}

export default Navbar;