import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function MainLayout() {
  return (
    <div className="app-container">
      <Navbar />
      <Sidebar />
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;