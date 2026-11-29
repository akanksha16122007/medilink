import React from "react";
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
  act,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Notifications from "../Components/Notifications";

// Mock navigation
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const APPOINTMENTS_KEY = "appointments";
const MEDICATIONS_KEY = "medilinkCurrentMedications";
const MEDICATION_ACTIONS_KEY = "medilinkMedicationReminderActions";
const DISMISSED_APPOINTMENTS_KEY = "medilinkDismissedAppointmentNotifications";

const renderNotifications = () => {
  return render(
    <MemoryRouter>
      <Notifications />
    </MemoryRouter>,
  );
};

describe("Notifications Component", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 10, 30, 10, 0, 0));

    localStorage.clear();
    mockNavigate.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("renders the notification bell", () => {
    renderNotifications();

    expect(
      screen.getByRole("button", { name: /Notifications/i }),
    ).toBeInTheDocument();
  });

  test("opens the notification panel", () => {
    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    expect(
      screen.getByRole("region", { name: "Notifications" }),
    ).toBeInTheDocument();
  });

  test("closes the notification panel", () => {
    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    fireEvent.click(
      screen.getByRole("button", { name: "Close notifications" }),
    );

    expect(
      screen.queryByRole("region", { name: "Notifications" }),
    ).not.toBeInTheDocument();
  });

  test("displays the empty state when there are no notifications", () => {
    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    expect(
      screen.getByText("You’re all caught up. No reminders right now."),
    ).toBeInTheDocument();
  });

  test("displays an upcoming appointment notification", () => {
    localStorage.setItem(
      APPOINTMENTS_KEY,
      JSON.stringify([
        {
          id: 1,
          doctor: "Dr. Riya Sharma",
          specialist: "Cardiologist",
          date: "2026-11-30",
          time: "10:30 AM",
        },
      ]),
    );

    renderNotifications();

    expect(
      screen.getByText("1", { selector: ".notification-count" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    expect(screen.getByText("Upcoming appointment")).toBeInTheDocument();

    expect(
      screen.getByText("Dr. Riya Sharma · Cardiologist"),
    ).toBeInTheDocument();
  });

  test("navigates to the appointment planner", () => {
    localStorage.setItem(
      APPOINTMENTS_KEY,
      JSON.stringify([
        {
          id: 101,
          doctor: "Dr. Riya Sharma",
          specialist: "Cardiologist",
          date: "2026-11-30",
          time: "10:30 AM",
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    fireEvent.click(screen.getByRole("button", { name: "View appointment" }));

    expect(mockNavigate).toHaveBeenCalledWith(
      "/AppointmentPlanner?appointmentId=101",
    );
  });

  test("dismisses an appointment notification", () => {
    localStorage.setItem(
      APPOINTMENTS_KEY,
      JSON.stringify([
        {
          id: 102,
          doctor: "Dr. Test Doctor",
          specialist: "Dentist",
          date: "2026-11-30",
          time: "10:30 AM",
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Dismiss appointment notification",
      }),
    );

    expect(screen.queryByText("Upcoming appointment")).not.toBeInTheDocument();

    expect(
      JSON.parse(localStorage.getItem(DISMISSED_APPOINTMENTS_KEY)),
    ).toContain("102");
  });

  test("displays a medication reminder", () => {
    localStorage.setItem(
      MEDICATIONS_KEY,
      JSON.stringify([
        {
          id: 1,
          name: "Paracetamol",
          dosage: "500mg",
          reminderEnabled: true,
          times: ["9:45 AM"],
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    expect(screen.getByText("Medicine dose due")).toBeInTheDocument();

    expect(screen.getByText("Paracetamol · 500mg")).toBeInTheDocument();
  });

  test("marks a medication reminder as Taken", () => {
    localStorage.setItem(
      MEDICATIONS_KEY,
      JSON.stringify([
        {
          id: 2,
          name: "Vitamin D",
          dosage: "1000 IU",
          reminderEnabled: true,
          times: ["9:45 AM"],
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    fireEvent.click(screen.getByRole("button", { name: /Taken/i }));

    const savedActions = JSON.parse(
      localStorage.getItem(MEDICATION_ACTIONS_KEY),
    );

    expect(Object.values(savedActions)).toContain("taken");

    expect(screen.queryByText("Medicine dose due")).not.toBeInTheDocument();
  });

  test("dismisses a medication reminder", () => {
    localStorage.setItem(
      MEDICATIONS_KEY,
      JSON.stringify([
        {
          id: 3,
          name: "Calcium",
          dosage: "500mg",
          reminderEnabled: true,
          times: ["9:45 AM"],
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    const savedActions = JSON.parse(
      localStorage.getItem(MEDICATION_ACTIONS_KEY),
    );

    expect(Object.values(savedActions)).toContain("dismissed");

    expect(screen.queryByText("Medicine dose due")).not.toBeInTheDocument();
  });

  test("does not display appointments outside the reminder window", () => {
    localStorage.setItem(
      APPOINTMENTS_KEY,
      JSON.stringify([
        {
          id: 4,
          doctor: "Dr. Future Doctor",
          specialist: "Neurologist",
          date: "2026-11-30",
          time: "12:00 PM",
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    expect(
      screen.getByText("You’re all caught up. No reminders right now."),
    ).toBeInTheDocument();
  });

  test("does not display medication reminders when reminders are disabled", () => {
    localStorage.setItem(
      MEDICATIONS_KEY,
      JSON.stringify([
        {
          id: 5,
          name: "Test Medicine",
          dosage: "250mg",
          reminderEnabled: false,
          times: ["9:45 AM"],
        },
      ]),
    );

    renderNotifications();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));

    expect(
      screen.getByText("You’re all caught up. No reminders right now."),
    ).toBeInTheDocument();
  });
});
