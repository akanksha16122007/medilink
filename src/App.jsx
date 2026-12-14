import "./App.css";
import React, { createContext, useContext, useState } from "react";

import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Header from "./Components/Header";
import Footer from "./Components/Footer";
import Sidebar from "./Components/Sidebar";
import MedicalGlossary from "./Components/MedicalGlossary";

import Home from "./Pagess/Home";
import Login from "./Pagess/Login";
import Profile from "./Pagess/Profile";
import Records from "./Pagess/Records";
import SignUp from "./Pagess/SignUp";
import Dashboard from "./Pagess/Dashboard";
import DocumentVault from "./Pagess/DocumentVault";
import HealthInsurance from "./Pagess/HealthInsurance";
import AppointmentPlanner from "./Pagess/AppointmentPlanner";
import Settings from "./Pagess/Settings";
import NotFound from "./Components/NotFound"; // Imported 404 Page

import ProtectedRoutes from "./utils/ProtectedRoutes";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import EmergencyHealthPage from "./Components/EmergencyHealthPage";

// Create Context
export const ThemeContext = createContext();

function AppShell() {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  // State to control the mobile sidebar visibility
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Opens or closes the mobile sidebar
  const toggleMobileSidebar = () => {
    setMobileSidebarOpen((previous) => !previous);
  };

  // Closes the mobile sidebar
  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  // Valid defined paths in the application
  const validPaths = [
    "/",
    "/login",
    "/signup",
    "/profile",
    "/dashboard",
    "/records",
    "/DocumentVault",
    "/HealthInsurance",
    "/emergency-id",
    "/medical-glossary",
    "/settings",
    "/AppointmentPlanner",
  ];

  // Hide sidebar on auth pages OR non-existent 404 routes
  const is404 = !validPaths.includes(location.pathname);
  const hideSidebar =
    location.pathname === "/login" || location.pathname === "/signup" || is404;

  return (
    <>
      <Header
        darkMode={darkMode}
        toggleTheme={toggleTheme}
        onMobileMenuToggle={toggleMobileSidebar}
      />

      <div className="app-layout">
        {/* Render the sidebar only on valid pages */}
        {!hideSidebar && (
          <>
            {/* Sidebar receives its mobile visibility state and close function */}
            <Sidebar
              mobileOpen={mobileSidebarOpen}
              onMobileClose={closeMobileSidebar}
            />

            {/* Dark overlay appears when the mobile sidebar is open */}
            {mobileSidebarOpen && (
              <div
                className="mobile-sidebar-overlay"
                onClick={closeMobileSidebar}
              />
            )}
          </>
        )}

        <div className="app-content">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoutes />}>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/records" element={<Records />} />

              <Route path="/DocumentVault" element={<DocumentVault />} />

              <Route path="/HealthInsurance" element={<HealthInsurance />} />

              <Route path="/emergency-id" element={<EmergencyHealthPage />} />

              <Route path="/medical-glossary" element={<MedicalGlossary />} />

              <Route
                path="/settings"
                element={
                  <Settings darkMode={darkMode} toggleTheme={toggleTheme} />
                }
              />

              <Route
                path="/AppointmentPlanner"
                element={<AppointmentPlanner />}
              />
            </Route>

            {/* Wildcard 404 Route (Must stay at the bottom) */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>

      <Footer />

      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => {
    setDarkMode((previous) => !previous);
  };

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
      <div className={darkMode ? "App dark" : "App"}>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;
