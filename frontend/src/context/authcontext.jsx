import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("instaAI_user")) || null;
    } catch {
      return null;
    }
  });

  const login = (userOrEmail) => {
    const newUser = typeof userOrEmail === "string"
      ? { name: userOrEmail.split("@")[0], email: userOrEmail }
      : userOrEmail;

    localStorage.setItem("instaAI_user", JSON.stringify(newUser));
    setUser(newUser);
  };

  const updateUser = (updates) => {
    setUser((currentUser) => {
      const updatedUser = { ...(currentUser || {}), ...updates };
      localStorage.setItem("instaAI_user", JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  const logout = () => {
    localStorage.removeItem("instaAI_token");
    localStorage.removeItem("instaAI_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
