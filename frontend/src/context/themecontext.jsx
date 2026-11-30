
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setCurrentTheme] = useState(() => {
    const savedTheme = localStorage.getItem("instaAI_theme");

    return savedTheme === "light" || savedTheme === "pink" ? "light" : "dark";
  });

  const dark = theme === "dark";

  const toggleTheme = () => {
    setCurrentTheme((prev) => prev === "dark" ? "light" : "dark");
  };

  const setTheme = (nextTheme) => setCurrentTheme(nextTheme === "light" || nextTheme === "pink" ? "light" : "dark");

  useEffect(() => {
    localStorage.setItem("instaAI_theme", theme);

    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      dark,
      theme,
      toggleTheme,
      setTheme,
    }),
    [dark, theme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <div className={dark ? "dark-theme" : "light-theme"}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}
