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

  return (
    <nav className="navbar">
      <NavLink to="/">Dashboard</NavLink>
      <NavLink to="/browse">Browse</NavLink>
      <NavLink to="/practice">Practice</NavLink>
      <NavLink to="/exam">Exam</NavLink>
      <NavLink to="/history">History</NavLink>
      <button onClick={toggleTheme}>{theme === "light" ? "Dark mode" : "Light mode"}</button>
    </nav>
  );
}
