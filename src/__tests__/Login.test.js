import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Login from "../Pagess/Login";

// Dummy pages to check navigation
const Home = () => <h1>Home Page</h1>;
const Signup = () => <h1>Signup Page</h1>;

// Clear localStorage before each test
beforeEach(() => {
  localStorage.clear();
});

describe("Login Page Tests", () => {

  // Test 1: Check if all login elements are displayed
  test("displays the login page correctly", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByText("Welcome Back!")).toBeInTheDocument();
    expect(screen.getByText("Login to your account")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });

  // Test 2: Check login with correct demo email and password
  test("logs in with correct demo credentials", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "testing@gmail.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "test11@@" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    // Check if login was successful
    expect(screen.getByText("Home Page")).toBeInTheDocument();

    // Check if user details were saved in localStorage
    const user = JSON.parse(localStorage.getItem("user"));

    expect(user.email).toBe("testing@gmail.com");
    expect(user.password).toBe("test11@@");
  });

  // Test 3: Check login with incorrect credentials
  test("shows an error for incorrect credentials", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "wrong@gmail.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "wrong123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    expect(localStorage.getItem("user")).toBeNull();
  });

  // Test 4: Check login using saved signup details
  test("logs in using previously saved signup details", () => {

    // Add signup details to localStorage
    localStorage.setItem(
      "signup",
      JSON.stringify({
        name: "Test User",
        email: "user@gmail.com",
        pass: "password123"
      })
    );

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "user@gmail.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByText("Home Page")).toBeInTheDocument();

    const user = JSON.parse(localStorage.getItem("user"));

    expect(user.name).toBe("Test User");
    expect(user.email).toBe("user@gmail.com");
  });

  // Test 5: Check show and hide password feature
  test("shows and hides the password", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const password = screen.getByPlaceholderText("Enter your password");

    // Password is hidden initially
    expect(password).toHaveAttribute("type", "password");

    // Show the password
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");

    // Hide the password again
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
  });

  // Test 6: Check navigation to signup page
  test("navigates to signup page", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Sign up"));

    expect(screen.getByText("Signup Page")).toBeInTheDocument();
  });

});