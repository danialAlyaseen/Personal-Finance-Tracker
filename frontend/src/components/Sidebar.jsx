import React, { useContext, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./sidebar.css";

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  if (!user) return null;

  const initials = user.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <>
      <button
        className="hamburger-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
        aria-expanded={isOpen}
      >
        <span className={`hamburger-icon ${isOpen ? "open" : ""}`}>
          <span></span>
          <span></span>
          <span></span>
        </span>
      </button>

      {isOpen && (
        <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />
      )}

      <div className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>

        <div className="logo-section">
          <h2 className="logo-text">💰 Ledger<span>ly</span></h2>
          <p className="user-greeting">Personal Finance Tracker</p>
        </div>

        <div className="menu-section">
          <p className="menu-label">Main Menu</p>

          <Link
            to="/"
            className={`nav-link ${location.pathname === "/" ? "active-link" : ""}`}
          >
            <span className="nav-icon">📊</span>
            Dashboard
          </Link>

          <Link
            to="/transactions"
            className={`nav-link ${location.pathname === "/transactions" ? "active-link" : ""}`}
          >
            <span className="nav-icon">💸</span>
            Transactions
          </Link>
          
        </div>

        <div className="footer-section">
          <div className="sidebar-user-card">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <p className="sidebar-user-name">{user.name}</p>
              <p className="sidebar-user-role">Member</p>
            </div>
          </div>

          <button onClick={logout} className="logout-btn">
            🚪 Sign Out
          </button>
        </div>

      </div>
    </>
  );
};

export default Sidebar;