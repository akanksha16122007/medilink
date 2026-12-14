import React, { useState } from "react";
import { Link } from "react-router-dom";

// Receive mobile sidebar state and close function from App.js
const Sidebar = ({ mobileOpen, onMobileClose }) => {
  // Preserve the existing desktop sidebar preference
  const [Open, setOpen] = useState(() => {
    const value = localStorage.getItem("sideBarOpen");

    if (value === null) {
      return true;
    }

    return JSON.parse(value);
  });

  // Handles expand/collapse functionality on desktop
  const handleClick = () => {
    setOpen(!Open);
    localStorage.setItem("sideBarOpen", !Open);
  };

  // Closes the sidebar when a navigation link is selected
  const handleNavigation = () => {
    onMobileClose();
  };

  return (
    <div
      className={`sidebar ${Open ? "open" : "closed"} ${
        mobileOpen ? "mobile-open" : ""
      }`}
    >
      <ul className="listItems">
        {/* Existing desktop sidebar expand/collapse button */}
        <li onClick={handleClick} className="menu-icon">
          <i className="fa-solid fa-bars desktop-menu-icon"></i>
        </li>

        {/* Home navigation link */}
        <li>
          <Link to="/" onClick={handleNavigation}>
            <i className="fa-solid fa-house"></i>
            {(Open || mobileOpen) && <span> Home</span>}
          </Link>
        </li>

        {/* Dashboard navigation link */}
        <li>
          <Link to="/dashboard" onClick={handleNavigation}>
            <i className="fa-solid fa-chart-simple"></i>
            {(Open || mobileOpen) && <span> Dashboard</span>}
          </Link>
        </li>

        {/* Medical records navigation link */}
        <li>
          <Link to="/records" onClick={handleNavigation}>
            <i className="fa-regular fa-file-lines"></i>
            {(Open || mobileOpen) && <span> Records</span>}
          </Link>
        </li>

        {/* Appointment planner navigation link */}
        <li>
          <Link to="/AppointmentPlanner" onClick={handleNavigation}>
            <i className="fa-regular fa-calendar"></i>
            {(Open || mobileOpen) && <span> Appointment Planner</span>}
          </Link>
        </li>

        {/* Profile navigation link */}
        <li>
          <Link to="/profile" onClick={handleNavigation}>
            <i className="fa-solid fa-user"></i>
            {(Open || mobileOpen) && <span> Profile</span>}
          </Link>
        </li>

        {/* Health insurance navigation link */}
        <li>
          <Link to="/HealthInsurance" onClick={handleNavigation}>
            <i className="fa-solid fa-heart-circle-check"></i>
            {(Open || mobileOpen) && <span> Health Insurance</span>}
          </Link>
        </li>

        {/* Document vault navigation link */}
        <li>
          <Link to="/DocumentVault" onClick={handleNavigation}>
            <i className="fa-regular fa-folder-open"></i>
            {(Open || mobileOpen) && <span> Document Vault</span>}
          </Link>
        </li>

        {/* Settings navigation link */}
        <li>
          <Link to="/settings" onClick={handleNavigation}>
            <i className="fa-solid fa-gear"></i>
            {(Open || mobileOpen) && <span> Settings</span>}
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
