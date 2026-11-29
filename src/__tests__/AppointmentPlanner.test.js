import React from "react";
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppointmentPlanner from "../Pagess/AppointmentPlanner";
import { toast } from "react-toastify";

// Mock toast notifications
jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

// Mock Calendar component
jest.mock("../Components/Calendar", () => {
  return function MockCalendar() {
    return <div>Calendar</div>;
  };
});

// Helper function
const renderAppointmentPlanner = (initialEntry = "/") => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppointmentPlanner />
    </MemoryRouter>,
  );
};

describe("AppointmentPlanner Component", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test("renders the appointment planner heading and subtitle", () => {
    renderAppointmentPlanner();

    expect(screen.getByText("Smart Appointment Planner")).toBeInTheDocument();

    expect(
      screen.getByText("Manage your healthcare visits in one place."),
    ).toBeInTheDocument();
  });

  test("displays upcoming appointments", () => {
    renderAppointmentPlanner();

    const upcomingSection = document.querySelector(".upcoming-appointment");

    expect(upcomingSection).toBeInTheDocument();

    expect(
      within(upcomingSection).getByText("Dr. Riya Sharma"),
    ).toBeInTheDocument();
  });

  test("displays recent appointments with their statuses", () => {
    renderAppointmentPlanner();

    const recentSection = document.querySelector(".recent-appointment");

    expect(recentSection).toBeInTheDocument();

    expect(
      within(recentSection).getByText("Dr. Priya Malhotra"),
    ).toBeInTheDocument();

    expect(within(recentSection).getAllByText("Completed")).toHaveLength(4);

    expect(within(recentSection).getByText("Cancelled")).toBeInTheDocument();

    expect(within(recentSection).getByText("Missed")).toBeInTheDocument();
  });

  test("opens the booking modal", () => {
    const { container } = renderAppointmentPlanner();

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ Book Appointment/i,
      }),
    );

    expect(container.querySelector(".modal-overlay")).toBeInTheDocument();
  });

  test("closes the booking modal", () => {
    const { container } = renderAppointmentPlanner();

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ Book Appointment/i,
      }),
    );

    expect(container.querySelector(".modal-overlay")).toBeInTheDocument();

    fireEvent.click(container.querySelector(".close button"));

    expect(container.querySelector(".modal-overlay")).not.toBeInTheDocument();
  });

  test("allows the user to select a morning time slot", () => {
    renderAppointmentPlanner();

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ Book Appointment/i,
      }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Morning/i,
      }),
    );

    const morningSlot = screen.getByText("8:00 AM");

    expect(morningSlot).toBeInTheDocument();

    fireEvent.click(morningSlot);
  });

  test("allows the user to select an evening time slot", () => {
    renderAppointmentPlanner();

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ Book Appointment/i,
      }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Evening/i,
      }),
    );

    const eveningSlot = screen.getByText("4:00 PM");

    expect(eveningSlot).toBeInTheDocument();

    fireEvent.click(eveningSlot);
  });

  test("shows an error when booking without selecting a time slot", () => {
    renderAppointmentPlanner();

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ Book Appointment/i,
      }),
    );

    const form = document.querySelector(".modal-overlay form");

    fireEvent.submit(form);

    expect(toast.error).toHaveBeenCalledWith("Please select a time slot!");
  });

  test("successfully books an appointment", async () => {
    renderAppointmentPlanner();

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ Book Appointment/i,
      }),
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your name"), {
      target: { value: "Test Patient" },
    });

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Cardiologist" },
    });

    fireEvent.change(screen.getByPlaceholderText("Select date..."), {
      target: { value: "2026-12-20" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /Morning/i,
      }),
    );

    fireEvent.click(screen.getByText("8:00 AM"));

    fireEvent.click(screen.getByLabelText("In-person visit"));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Book Appointment",
      }),
    );

    expect(toast.success).toHaveBeenCalledWith(
      "Appointment Booked Successfully!",
    );

    await waitFor(() => {
      expect(document.querySelector(".modal-overlay")).not.toBeInTheDocument();
    });
  });

  test("loads saved appointments from localStorage", () => {
    const savedAppointments = [
      {
        id: 101,
        doctor: "Dr. Test Doctor",
        specialist: "Cardiologist",
        date: "2026-12-20",
        time: "10:00 AM",
        type: "In-person visit",
      },
    ];

    localStorage.setItem("appointments", JSON.stringify(savedAppointments));

    renderAppointmentPlanner();

    expect(screen.getByText("Dr. Test Doctor")).toBeInTheDocument();
  });

  test("cancels an upcoming appointment", () => {
    renderAppointmentPlanner();

    const upcomingSection = document.querySelector(".upcoming-appointment");

    const appointmentCard = within(upcomingSection)
      .getByText("Dr. Riya Sharma")
      .closest(".appointment-card");

    expect(appointmentCard).toBeInTheDocument();

    const cancelButton = within(appointmentCard).getByRole("button");

    fireEvent.click(cancelButton);

    expect(
      within(upcomingSection).queryByText("Dr. Riya Sharma"),
    ).not.toBeInTheDocument();
  });

  test("saves appointments to localStorage", async () => {
    renderAppointmentPlanner();

    await waitFor(() => {
      const savedAppointments = JSON.parse(
        localStorage.getItem("appointments"),
      );

      expect(savedAppointments).toHaveLength(6);
    });
  });

  test("renders the component with an appointment ID in the URL", () => {
    const savedAppointments = [
      {
        id: 123,
        doctor: "Dr. Test Doctor",
        specialist: "Cardiologist",
        date: "2026-12-20",
        time: "10:00 AM",
        type: "In-person visit",
      },
    ];

    localStorage.setItem("appointments", JSON.stringify(savedAppointments));

    renderAppointmentPlanner("/?appointmentId=123");

    expect(screen.getByText("Dr. Test Doctor")).toBeInTheDocument();
  });
});
