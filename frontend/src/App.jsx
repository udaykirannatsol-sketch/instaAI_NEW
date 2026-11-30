
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/authcontext";
import { ThemeProvider } from "./context/themecontext";

import ProtectedRoute from "./components/protectedroute";
import MainLayout from "./layouts/mainlayout";
import AuthLayout from "./layouts/authlayout";

import Home from "./pages/home";
import Explore from "./pages/explore";
import CreatePost from "./pages/createpost";
import Messages from "./pages/messages";
import Notifications from "./pages/notifications";
import AIChat from "./pages/AIchat";
import Profile from "./pages/profile";
import Settings from "./pages/settings";
import Login from "./pages/login";
import Register from "./pages/register";
import EditProfile from "./pages/editprofile";
import UserProfile from "./pages/userprofile";

import "./App.css";
import "./App.ai.css";

// Temporary Reels page
function Reels() {
  return (
    <div className="page-container">
      <h2>Reels</h2>
      <p>Reels feature is coming soon!</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <Routes>

            {/* Public Authentication Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Protected Application Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>

                <Route path="/" element={<Home />} />

                <Route path="/explore" element={<Explore />} />

                <Route path="/reels" element={<Reels />} />

                <Route path="/create" element={<CreatePost />} />

                <Route path="/messages" element={<Messages />} />

                <Route
                  path="/notifications"
                  element={<Notifications />}
                />

                {/* Ollama AI Assistant */}
                <Route
                  path="/ai"
                  element={<AIChat />}
                />

                <Route path="/profile" element={<Profile />} />

                <Route path="/users/:userId" element={<UserProfile />} />

                <Route path="/settings" element={<Settings />} />

                <Route
                  path="/edit-profile"
                  element={<EditProfile />}
                />

              </Route>
            </Route>

            {/* Unknown Routes */}
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
