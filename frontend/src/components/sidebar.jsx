
import {
  Home,
  Compass,
  PlusSquare,
  MessageCircle,
  Heart,
  User,
  Settings,
  Sparkles
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const links = [
    { name: "Home", path: "/", icon: Home },
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Create Post", path: "/create", icon: PlusSquare },
    { name: "Messages", path: "/messages", icon: MessageCircle },
    { name: "Notifications", path: "/notifications", icon: Heart },
    { name: "AI Assistant", path: "/ai", icon: Sparkles },
    { name: "Profile", path: "/profile", icon: User },
    { name: "Settings", path: "/settings", icon: Settings }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <span>MENU</span>
      </div>

      <nav className="sidebar-nav">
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
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

    </aside>
  );
}

export default Sidebar;
