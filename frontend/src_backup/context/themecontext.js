
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const savedTheme = localStorage.getItem("instaAI_theme");

    return savedTheme ? savedTheme === "dark" : true;
  });

  const toggleTheme = () => {
    setDark((prev) => !prev);
  };

  useEffect(() => {
    const theme = dark ? "dark" : "light";

    localStorage.setItem("instaAI_theme", theme);

    document.documentElement.setAttribute("data-theme", theme);
  }, [dark]);

  const value = useMemo(
    () => ({
      dark,
      toggleTheme,
      setDark,
    }),
    [dark]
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
