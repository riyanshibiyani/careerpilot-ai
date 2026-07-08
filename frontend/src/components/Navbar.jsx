import React from "react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/resume-analyzer", label: "Resume Analyzer" },
  { to: "/interview-coach", label: "Interview Coach" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/chat", label: "Career Chat" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="logo">
          <span className="logo-mark" />
          CareerPilot AI
        </NavLink>
        <nav className="nav-links">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
