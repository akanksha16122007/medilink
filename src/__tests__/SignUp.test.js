
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SignUp from "../Pagess/SignUp";

// Clear localStorage before every test
beforeEach(() => {
  localStorage.clear();
  jest.spyOn(window, "alert").mockImplementation(() => {});
});

// Restore alert after every test
afterEach(() => {
  jest.restoreAllMocks();
});

describe("SignUp Page Tests", () => {

  // Test 1: Check whether all signup fields are displayed
  test("displays the signup form correctly", () => {
    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    );

    expect(screen.getByText("Sign Up")).toBeInTheDocument();

    expect(screen.getByPlaceholderText("Enter your full name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your phone number")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Create a password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Confirm your password")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Create Account" })).toBeInTheDocument();
  });

  // Test 2: Check whether user can enter signup details
  test("accepts user input in signup fields", () => {
    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "Test User" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" }
    });

    expect(screen.getByPlaceholderText("Enter your full name")).toHaveValue("Test User");
    expect(screen.getByPlaceholderText("Enter your email")).toHaveValue("test@gmail.com");
  });

  // Test 3: Check successful signup with valid details
  test("saves signup details when all information is valid", () => {
    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "Test User" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your phone number"), {
      target: { value: "9876543210" }
    });

    fireEvent.change(screen.getByPlaceholderText("Create a password"), {
      target: { value: "password123" }
    });

    fireEvent.change(screen.getByPlaceholderText("Confirm your password"), {
      target: { value: "password123" }
    });

    fireEvent.click(screen.getByLabelText("I agree to the Terms & Conditions."));

    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    // Check whether signup details were saved
    const savedSignup = JSON.parse(localStorage.getItem("signup"));

    expect(savedSignup.name).toBe("Test User");
    expect(savedSignup.email).toBe("test@gmail.com");
    expect(savedSignup.pass).toBe("password123");

    expect(window.alert).toHaveBeenCalledWith("Sign up saved!");
  });

  // Test 4: Check password mismatch validation
  test("shows an alert when passwords do not match", () => {
    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "Test User" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your phone number"), {
      target: { value: "9876543210" }
    });

    fireEvent.change(screen.getByPlaceholderText("Create a password"), {
      target: { value: "password123" }
    });

    fireEvent.change(screen.getByPlaceholderText("Confirm your password"), {
      target: { value: "different123" }
    });

    fireEvent.click(screen.getByLabelText("I agree to the Terms & Conditions."));

    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(window.alert).toHaveBeenCalledWith("Passwords do not match");

    // Signup details should not be saved
    expect(localStorage.getItem("signup")).toBeNull();
  });

  // Test 5: Check terms and conditions validation
  test("shows an alert when terms and conditions are not accepted", () => {
    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "Test User" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your phone number"), {
      target: { value: "9876543210" }
    });

    fireEvent.change(screen.getByPlaceholderText("Create a password"), {
      target: { value: "password123" }
    });

    fireEvent.change(screen.getByPlaceholderText("Confirm your password"), {
      target: { value: "password123" }
    });

    // Terms checkbox is deliberately left unchecked
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(window.alert).toHaveBeenCalledWith(
      "Please agree to the Terms & Conditions"
    );

    expect(localStorage.getItem("signup")).toBeNull();
  });

  // Test 6: Check whether previously saved signup details are loaded
  test("loads previously saved signup details", () => {
    // Save some signup details before rendering
    localStorage.setItem(
      "signup",
      JSON.stringify({
        name: "Saved User",
        dob: "2004-05-10",
        gender: "Male",
        phoneno: "9876543210",
        email: "saved@gmail.com",
        pass: "password123",
        cpass: "password123",
        check: true
      })
    );

    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    );

    // Check whether saved information appears in the form
    expect(screen.getByPlaceholderText("Enter your full name")).toHaveValue("Saved User");
    expect(screen.getByPlaceholderText("Enter your email")).toHaveValue("saved@gmail.com");
    expect(screen.getByPlaceholderText("Enter your phone number")).toHaveValue("9876543210");
  });

});