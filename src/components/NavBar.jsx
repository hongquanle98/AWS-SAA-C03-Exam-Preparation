import { NavLink } from "react-router-dom";
import { getSettings, updateSettings } from "../lib/storage.js";
import { useState } from "react";

export default function NavBar() {
  const [theme, setTheme] = useState(getSettings().theme);
  const [menuOpen, setMenuOpen] = useState(false);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    updateSettings({ theme: next });
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }

  const linkClass = ({ isActive }) => (isActive ? "active" : undefined);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-row">
        <span className="navbar-brand">saa-prep$</span>
        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
      <div className={`nav-links${menuOpen ? " open" : ""}`}>
        <NavLink to="/" end className={linkClass} onClick={closeMenu}>Dashboard</NavLink>
        <NavLink to="/browse" className={linkClass} onClick={closeMenu}>Browse</NavLink>
        <NavLink to="/practice" className={linkClass} onClick={closeMenu}>Practice</NavLink>
        <NavLink to="/exam" className={linkClass} onClick={closeMenu}>Exam</NavLink>
        <NavLink to="/history" className={linkClass} onClick={closeMenu}>History</NavLink>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </div>
    </nav>
  );
}
