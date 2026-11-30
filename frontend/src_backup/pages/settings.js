import { useTheme } from "../context/ThemeContext";

function Settings() {
  const { dark, toggleTheme } = useTheme();

  return (
    <div className="card">
      <h1>Settings ⚙️</h1>

      <div className="setting-row">
        <span>Dark Theme</span>
        <button className="primary-btn" onClick={toggleTheme}>
          {dark ? "Dark Mode" : "Light Mode"}
        </button>
      </div>
    </div>
  );
}

export default Settings;