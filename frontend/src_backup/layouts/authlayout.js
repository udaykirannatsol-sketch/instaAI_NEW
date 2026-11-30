import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-brand">
        <h1>InstaAI</h1>
        <p>Connect. Share. Discover with AI.</p>
      </div>
      <Outlet />
    </div>
  );
}

export default AuthLayout;