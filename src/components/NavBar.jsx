import { NavLink } from "react-router-dom";
import { getSettings, updateSettings } from "../lib/storage.js";
import { useState } from "react";

export default function NavBar() {
  const [theme, setTheme] = useState(getSettings().theme);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    updateSettings({ theme: next });
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }

  const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

  return (
    <nav className="navbar">
      <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
      <NavLink to="/browse" className={linkClass}>Browse</NavLink>
      <NavLink to="/practice" className={linkClass}>Practice</NavLink>
      <NavLink to="/exam" className={linkClass}>Exam</NavLink>
      <NavLink to="/history" className={linkClass}>History</NavLink>
      <button onClick={toggleTheme}>{theme === "light" ? "Dark mode" : "Light mode"}</button>
    </nav>
  );
}
