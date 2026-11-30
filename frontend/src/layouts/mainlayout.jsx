
import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "../components/navabar";
import Sidebar from "../components/sidebar";

import "./mainlayout.css";
import "../pages/pages.css";

function MainLayout() {
  const { pathname } = useLocation();
  const contentRef = useRef(null);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [pathname]);

  return (
    <div className="app-container">
      <Navbar />

      <Sidebar />

      <main className="page-content" ref={contentRef}>
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
