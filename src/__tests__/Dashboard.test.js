import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "../Pagess/Dashboard";

jest.mock("react-qr-code", () => {
  return function MockQRCode() {
    return <svg data-testid="mock-qr-code" />;
  };
});

const renderDashboard = () =>
  render(
    <MemoryRouter
  future={{
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  }}
>
      <Dashboard />
    </MemoryRouter>,
  );

describe("Dashboard Component", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.spyOn(global, "fetch").mockRejectedValue(new Error("Network unavailable"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("renders the dashboard overview and main sections", () => {
    renderDashboard();

    expect(
      screen.getByText("Good to see you, User"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
  name: "Current Medications",
  level: 3,
}),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Recent Medical Records/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Upcoming Appointments/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Nearby Healthcare/i }),
    ).toBeInTheDocument();
  });

  test("shows saved profile name and profile completion", () => {
    localStorage.setItem(
      "personalInfo",
      JSON.stringify({
        name: "Test Patient",
        dob: "2000-01-01",
        gender: "Other",
        phoneno: "1234567890",
        email: "test@example.com",
      }),
    );

    localStorage.setItem(
      "medicalInfo",
      JSON.stringify({
        bloodGroup: "O+",
        allergies: "None",
        chronicConditions: "None",
      }),
    );

    localStorage.setItem(
      "emergencyInfo",
      JSON.stringify({
        name: "Emergency Contact",
        phone: "9999999999",
        relation: "Parent",
      }),
    );

    renderDashboard();

    expect(
      screen.getByText("Good to see you, Test Patient"),
    ).toBeInTheDocument();

    expect(screen.getByText("100% complete")).toBeInTheDocument();
  });

  test("shows saved medical records and upcoming appointments", () => {
    localStorage.setItem(
      "medilinkRecords",
      JSON.stringify([
        {
          id: 1,
          type: "Blood Test",
          date: "2026-11-20",
          doctor: "Test Doctor",
          notes: "Routine checkup",
        },
      ]),
    );

    localStorage.setItem(
      "appointments",
      JSON.stringify([
        {
          id: 2,
          doctor: "Dr. Future Doctor",
          specialist: "Cardiologist",
          date: "2099-12-20",
          time: "10:00 AM",
        },
      ]),
    );

    renderDashboard();

    expect(screen.getByText("Blood Test")).toBeInTheDocument();
    expect(screen.getByText("Dr. Test Doctor")).toBeInTheDocument();
    expect(screen.getByText("Dr. Future Doctor")).toBeInTheDocument();
    expect(screen.getByText("Cardiologist")).toBeInTheDocument();
  });

  test("opens the add medication form and saves a medication", async () => {
    renderDashboard();

    fireEvent.click(
      screen.getAllByRole("button", { name: /Add medication/i })[0],
    );

    expect(
      screen.getByRole("dialog", { name: /Add medication/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Medicine name/i), {
      target: { value: "Test Medicine" },
    });

    fireEvent.change(screen.getByLabelText(/Dosage/i), {
      target: { value: "500 mg" },
    });

    fireEvent.change(screen.getByLabelText(/Dose 1 hour/i), {
      target: { value: "9" },
    });

    fireEvent.change(screen.getByLabelText(/Dose 1 minute/i), {
      target: { value: "30" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /Save medication/i }),
    );

    expect(screen.getByText("Test Medicine")).toBeInTheDocument();
    expect(screen.getByText("Dosage: 500 mg")).toBeInTheDocument();

    await waitFor(() => {
      const savedMedications = JSON.parse(
        localStorage.getItem("medilinkCurrentMedications"),
      );

      expect(savedMedications).toHaveLength(1);
      expect(savedMedications[0].name).toBe("Test Medicine");
      expect(savedMedications[0].dosage).toBe("500 mg");
    });
  });

  test("opens and closes the Emergency Health ID modal", () => {
    renderDashboard();

    fireEvent.click(
      screen.getByRole("button", { name: "Emergency Health ID" }),
    );

    expect(
      screen.getByRole("dialog", { name: /Your Emergency Health ID/i }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("mock-qr-code")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Close Emergency Health ID" }),
    );

    expect(
      screen.queryByRole("dialog", { name: /Your Emergency Health ID/i }),
    ).not.toBeInTheDocument();
  });
});