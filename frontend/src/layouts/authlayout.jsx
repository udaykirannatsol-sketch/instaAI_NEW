
import { Outlet } from "react-router-dom";
import "./authlayout.css";

function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-brand">
        <h1>InstaAI ✦</h1>
        <p>Connect. Share. Discover with AI.</p>
      </div>

      <Outlet />

      <p className="auth-footer">
        © 2026 InstaAI. All rights reserved.
      </p>
    </div>
  );
}

export default AuthLayout;
