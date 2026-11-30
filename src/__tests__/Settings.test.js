import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Settings from "../Pagess/Settings";

const LocationDisplay = () => {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
};

const renderSettings = (props = {}) =>
  render(
    <MemoryRouter
        initialEntries={["/settings"]}
        future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
        }}
        >
      <Routes>
        <Route
          path="/settings"
          element={
            <Settings
              darkMode={false}
              toggleTheme={jest.fn()}
              {...props}
            />
          }
        />
        <Route path="/login" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  );

describe("Settings Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("renders settings sections and logout button", () => {
    renderSettings();

    expect(
      screen.getByRole("heading", {
        name: "Settings",
        exact: true,
        }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Appearance" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Accessibility" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Logout/i }),
    ).toBeInTheDocument();
  });

  test("calls the theme toggle when dark mode is switched", () => {
    const toggleTheme = jest.fn();

    renderSettings({ toggleTheme });

    fireEvent.click(
      screen.getByRole("switch", { name: "Toggle dark mode" }),
    );

    expect(toggleTheme).toHaveBeenCalledTimes(1);
  });

  test("saves the reduced motion preference", () => {
    renderSettings();

    const reducedMotionSwitch = screen.getByRole("switch", {
      name: "Toggle reduced motion",
    });

    fireEvent.click(reducedMotionSwitch);

    expect(reducedMotionSwitch).toHaveAttribute("aria-checked", "true");
    expect(localStorage.getItem("medilinkReducedMotion")).toBe("true");
    expect(document.documentElement).toHaveClass("reduce-motion");
  });

  test("keeps settings unchanged when reset is cancelled", () => {
    localStorage.setItem("medilinkReducedMotion", "true");
    jest.spyOn(window, "confirm").mockReturnValue(false);

    renderSettings();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));

    expect(window.confirm).toHaveBeenCalledWith(
      "Reset your appearance and accessibility settings to their defaults?",
    );

    expect(
      screen.getByRole("switch", { name: "Toggle reduced motion" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  test("resets reduced motion when reset is confirmed", () => {
    localStorage.setItem("medilinkReducedMotion", "true");
    jest.spyOn(window, "confirm").mockReturnValue(true);

    renderSettings();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));

    expect(
      screen.getByRole("switch", { name: "Toggle reduced motion" }),
    ).toHaveAttribute("aria-checked", "false");

    expect(localStorage.getItem("medilinkReducedMotion")).toBe("false");
    expect(document.documentElement).not.toHaveClass("reduce-motion");
  });

  test("does not log out when logout confirmation is cancelled", () => {
    localStorage.setItem("user", JSON.stringify({ name: "Test Patient" }));
    jest.spyOn(window, "confirm").mockReturnValue(false);

    renderSettings();

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(window.confirm).toHaveBeenCalledWith(
      "Are you sure you want to log out?",
    );

    expect(localStorage.getItem("user")).not.toBeNull();
    expect(screen.queryByTestId("location")).not.toBeInTheDocument();
  });

  test("removes the signed-in user and navigates to login after logout", () => {
    localStorage.setItem("user", JSON.stringify({ name: "Test Patient" }));
    jest.spyOn(window, "confirm").mockReturnValue(true);

    renderSettings();

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(localStorage.getItem("user")).toBeNull();
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
  });
});