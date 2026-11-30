import {
  Home, Compass, PlusSquare, MessageCircle,
  Heart, User, Settings, Sparkles
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { name: "Home", path: "/", icon: Home },
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Create Post", path: "/create", icon: PlusSquare },
    { name: "Messages", path: "/messages", icon: MessageCircle },
    { name: "Notifications", path: "/notifications", icon: Heart },
    { name: "AI Assistant", path: "/ai-chat", icon: Sparkles },
    { name: "Profile", path: "/profile", icon: User },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <h2>MENU</h2>

      {links.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={({ isActive }) =>
            isActive ? "side-link active" : "side-link"
          }
        >
          <Icon size={20} />
          {name}
        </NavLink>
      ))}

      <button
        className="logout-btn"
        onClick={() => {
          logout();
          navigate("/login");
        }}
      >
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;