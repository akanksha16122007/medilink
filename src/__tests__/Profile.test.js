
import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import Profile from "../Pagess/Profile";

beforeEach(() => {
  localStorage.clear();
});

describe("Profile Component", () => {
  test("renders all profile sections", () => {
    render(<Profile />);

    expect(
      screen.getByRole("heading", { name: /Personal Details/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Medical Information/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Emergency Contact/i })
    ).toBeInTheDocument();
  });

  test("shows default profile information when localStorage is empty", () => {
    render(<Profile />);

    expect(
      screen.getByRole("button", { name: /Edit Profile/i })
    ).toBeInTheDocument();

    expect(screen.getAllByText("Not Added").length).toBeGreaterThan(0);
  });

  test("loads saved personal details from localStorage", () => {
    localStorage.setItem(
      "personalDetails",
      JSON.stringify({
        name: "Jahnvi",
        gender: "Female",
        age: "19",
        location: "Rajpura",
      })
    );

    render(<Profile />);

    expect(
      screen.getByRole("heading", { name: "Jahnvi" })
    ).toBeInTheDocument();

    expect(screen.getByText("Rajpura")).toBeInTheDocument();
  });

  test("opens the Edit Profile form", () => {
    render(<Profile />);

    fireEvent.click(
      screen.getByRole("button", { name: /Edit Profile/i })
    );

    const nameInput = document.querySelector(
      '.profile-info input[name="name"]'
    );

    expect(nameInput).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Save Changes" })
    ).toBeInTheDocument();
  });

  test("updates and saves the main profile information", async () => {
    render(<Profile />);

    fireEvent.click(
      screen.getByRole("button", { name: /Edit Profile/i })
    );

    const nameInput = document.querySelector(
      '.profile-info input[name="name"]'
    );

    const locationInput = document.querySelector(
      '.profile-info input[name="location"]'
    );

    fireEvent.change(nameInput, {
      target: { value: "Jahnvi Sharma" },
    });

    fireEvent.change(locationInput, {
      target: { value: "Chandigarh" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Changes" })
    );

    expect(
      screen.getByRole("heading", { name: "Jahnvi Sharma" })
    ).toBeInTheDocument();

    await waitFor(() => {
      const saved = JSON.parse(
        localStorage.getItem("personalDetails")
      );

      expect(saved.name).toBe("Jahnvi Sharma");
      expect(saved.location).toBe("Chandigarh");
    });
  });

  test("cancels editing the main profile without saving changes", () => {
    render(<Profile />);

    fireEvent.click(
      screen.getByRole("button", { name: /Edit Profile/i })
    );

    const nameInput = document.querySelector(
      '.profile-info input[name="name"]'
    );

    fireEvent.change(nameInput, {
      target: { value: "Temporary Name" },
    });

    fireEvent.click(
      screen.getAllByRole("button", { name: "Cancel" })[0]
    );

    expect(
      screen.getByRole("heading", { name: "Not Added" })
    ).toBeInTheDocument();
  });

  test("opens the Personal Details edit form", () => {
    render(<Profile />);

    fireEvent.click(
      document.querySelector(".header-details button")
    );

    expect(
      document.querySelector('.body-details input[name="phoneno"]')
    ).toBeInTheDocument();

    expect(
      document.querySelector('.body-details input[name="email"]')
    ).toBeInTheDocument();
  });

  test("saves Personal Details information", async () => {
    render(<Profile />);

    fireEvent.click(
      document.querySelector(".header-details button")
    );

    const nameInput = document.querySelector(
      '.body-details input[name="name"]'
    );

    const emailInput = document.querySelector(
      '.body-details input[name="email"]'
    );

    fireEvent.change(nameInput, {
      target: { value: "Jahnvi Sharma" },
    });

    fireEvent.change(emailInput, {
      target: { value: "jahnvi@example.com" },
    });

    fireEvent.click(
      document.querySelector(".body-details button[type='submit']")
    );

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("personalInfo"));

      expect(saved.name).toEqual(["Jahnvi Sharma"]);
      expect(saved.email).toEqual(["jahnvi@example.com"]);
    });
  });

  test("opens and saves Medical Information", async () => {
    render(<Profile />);

    fireEvent.click(
      document.querySelector(".header-medical button")
    );

    const bloodGroupInput = document.querySelector(
      '.body-medical input[name="bloodGroup"]'
    );

    fireEvent.change(bloodGroupInput, {
      target: { value: "B+" },
    });

    fireEvent.click(
      document.querySelector(".body-medical button[type='submit']")
    );

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("medicalInfo"));
      expect(saved.bloodGroup).toBe("B+");
    });

    expect(screen.getByText("B+")).toBeInTheDocument();
  });

  test("cancels Medical Information editing", () => {
    render(<Profile />);

    fireEvent.click(
      document.querySelector(".header-medical button")
    );

    const bloodGroupInput = document.querySelector(
      '.body-medical input[name="bloodGroup"]'
    );

    fireEvent.change(bloodGroupInput, {
      target: { value: "AB+" },
    });

    fireEvent.click(
      document.querySelector(".body-medical button[type='button']")
    );

    expect(bloodGroupInput).not.toBeInTheDocument();
  });

  test("opens and saves Emergency Contact information", async () => {
    render(<Profile />);

    fireEvent.click(
      document.querySelector(".header-emergency button")
    );

    fireEvent.change(
      screen.getByPlaceholderText("Enter contact name"),
      { target: { value: "Amit Sharma" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText("Enter phone number"),
      { target: { value: "9876543210" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Mother, Father"),
      { target: { value: "Brother" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText("Enter address"),
      { target: { value: "Rajpura, Punjab" } }
    );

    fireEvent.click(
      document.querySelector(".body-emergency button[type='submit']")
    );

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("emergencyInfo"));

      expect(saved.name).toBe("Amit Sharma");
      expect(saved.phone).toBe("9876543210");
      expect(saved.relation).toBe("Brother");
      expect(saved.address).toBe("Rajpura, Punjab");
    });
  });

  test("loads saved medical and emergency information", () => {
    localStorage.setItem(
      "medicalInfo",
      JSON.stringify({
        bloodGroup: "O+",
        allergies: "Dust",
        chronicConditions: "None",
        currentMedications: "None",
        pastIllnesses: "Flu",
        otherNotes: "Regular checkups",
      })
    );

    localStorage.setItem(
      "emergencyInfo",
      JSON.stringify({
        name: "Amit",
        phone: "9876543210",
        relation: "Brother",
        address: "Punjab",
      })
    );

    render(<Profile />);

    expect(screen.getByText("O+")).toBeInTheDocument();
    expect(screen.getByText("Dust")).toBeInTheDocument();
    expect(screen.getByText("Amit")).toBeInTheDocument();
    expect(screen.getByText("Brother")).toBeInTheDocument();
  });
});
