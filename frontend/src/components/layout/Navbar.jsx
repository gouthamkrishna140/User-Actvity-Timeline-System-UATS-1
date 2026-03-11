import { Link, useLocation } from "react-router-dom";
import { logoutUser } from "../../services/authService";
import React from "react";

const Navbar = () => {
  const location = useLocation();
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const handleLogout = () => {
    logoutUser();
    window.location.href = "/login";
  };

  const linkClass = (path) =>
    `font-medium transition-colors ${
      location.pathname === path
        ? "text-indigo-600"
        : "text-slate-600 hover:text-indigo-600"
    }`;

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-indigo-600 hover:text-indigo-700">
          UATS
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/" className={linkClass("/")}>
            Timeline
          </Link>
          <Link to="/documents" className={linkClass("/documents")}>
            Documents
          </Link>

          {user && (
            <>
              <span className="text-sm text-slate-500 hidden sm:inline">
                {user.name || "User"}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-danger text-sm"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
