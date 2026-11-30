import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Records from "../Pagess/Records";

const renderRecords = (initialEntries = ["/"]) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Records />
    </MemoryRouter>
  );

beforeEach(() => {
  localStorage.clear();
  window.alert = jest.fn();
  window.confirm = jest.fn(() => true);
  window.print = jest.fn();
});

afterEach(() => {
  jest.clearAllMocks();
});

describe("Records Component", () => {
  test("renders the Medical Records heading", () => {
    renderRecords();

    expect(
      screen.getByRole("heading", { name: "Medical Records" })
    ).toBeInTheDocument();
  });

  test("displays the initial medical records", () => {
    renderRecords();

    expect(screen.getByText("Dr. Sharma")).toBeInTheDocument();
    expect(screen.getByText("Dr. Mehta")).toBeInTheDocument();
    expect(screen.getByText("Dr. Verma")).toBeInTheDocument();
    expect(screen.getByText("Dr. Kapoor")).toBeInTheDocument();
  });

  test("searches records by doctor name", () => {
    renderRecords();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search medical records",
      }),
      { target: { value: "Sharma" } }
    );

    expect(screen.getByText("Dr. Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Dr. Mehta")).not.toBeInTheDocument();
  });

  test("filters records by record type", () => {
    renderRecords();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Filter by record type",
      }),
      { target: { value: "Blood Test" } }
    );

    expect(screen.getByText("Dr. Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Dr. Mehta")).not.toBeInTheDocument();
  });

  test("opens the Add Medical Record form", () => {
    renderRecords();

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Record" })
    );

    expect(
      screen.getByRole("heading", { name: "Add Medical Record" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Doctor Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Doctor Phone Number")).toBeInTheDocument();
    expect(screen.getByLabelText("Date")).toBeInTheDocument();
    expect(screen.getByLabelText("Notes")).toBeInTheDocument();
  });

  test("adds a new medical record and saves it to localStorage", async () => {
    renderRecords();

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Record" })
    );

    fireEvent.change(screen.getByLabelText("Record Type"), {
      target: { value: "Blood Test" },
    });

    fireEvent.change(screen.getByLabelText("Doctor Name"), {
      target: { value: "Test" },
    });

    fireEvent.change(screen.getByLabelText("Doctor Phone Number"), {
      target: { value: "9876543210" },
    });

    fireEvent.change(screen.getByLabelText("Date"), {
      target: { value: "2026-11-20" },
    });

    fireEvent.change(screen.getByLabelText("Notes"), {
      target: { value: "Routine health checkup" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Record" })
    );

    expect(screen.getByText("Dr. Test")).toBeInTheDocument();

    await waitFor(() => {
      const savedRecords = JSON.parse(
        localStorage.getItem("medilinkRecords")
      );

      expect(savedRecords).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            doctor: "Test",
            doctorPhone: "9876543210",
            date: "2026-11-20",
            notes: "Routine health checkup",
          }),
        ])
      );
    });
  });

  test("shows an alert when required fields are missing", () => {
    renderRecords();

    fireEvent.click(
      screen.getByRole("button", { name: "+ Add Record" })
    );

    fireEvent.change(screen.getByLabelText("Record Type"), {
      target: { value: "Blood Test" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Record" })
    );

    expect(window.alert).toHaveBeenCalledWith(
      "Please fill in all fields."
    );
  });

  test("opens the record details when View is clicked", () => {
    renderRecords();

    const recordCard = screen
      .getByText("Dr. Sharma")
      .closest("article");

    fireEvent.click(
      within(recordCard).getByRole("button", { name: "View" })
    );

    expect(
      screen.getByRole("heading", { name: "Medical Record" })
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("Routine blood test")
    ).toHaveLength(2);
  });

  test("opens the edit form for an existing record", () => {
    renderRecords();

    const recordCard = screen
      .getByText("Dr. Sharma")
      .closest("article");

    fireEvent.click(
      within(recordCard).getByRole("button", { name: "Edit" })
    );

    expect(
      screen.getByRole("heading", { name: "Edit Medical Record" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Doctor Name")).toHaveValue("Sharma");
  });

  test("deletes a record after confirmation", async () => {
    renderRecords();

    const recordCard = screen
      .getByText("Dr. Sharma")
      .closest("article");

    fireEvent.click(
      within(recordCard).getByRole("button", { name: "Delete" })
    );

    expect(window.confirm).toHaveBeenCalled();

    expect(screen.queryByText("Dr. Sharma")).not.toBeInTheDocument();

    await waitFor(() => {
      const savedRecords = JSON.parse(
        localStorage.getItem("medilinkRecords")
      );

      expect(savedRecords).not.toEqual(
        expect.arrayContaining([
          expect.objectContaining({ doctor: "Sharma" }),
        ])
      );
    });
  });

  test("does not delete a record if confirmation is cancelled", () => {
    window.confirm.mockReturnValueOnce(false);

    renderRecords();

    const recordCard = screen
      .getByText("Dr. Sharma")
      .closest("article");

    fireEvent.click(
      within(recordCard).getByRole("button", { name: "Delete" })
    );

    expect(screen.getByText("Dr. Sharma")).toBeInTheDocument();
  });

  test("opens the print preview", () => {
    renderRecords();

    const recordCard = screen
      .getByText("Dr. Sharma")
      .closest("article");

    fireEvent.click(
      within(recordCard).getByRole("button", { name: "Print" })
    );

    expect(
      screen.getByText("PERSONAL MEDICAL RECORD")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Print Document/i })
    ).toBeInTheDocument();
  });

  test("calls window.print when Print Document is clicked", () => {
    renderRecords();

    const recordCard = screen
      .getByText("Dr. Sharma")
      .closest("article");

    fireEvent.click(
      within(recordCard).getByRole("button", { name: "Print" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Print Document/i })
    );

    expect(window.print).toHaveBeenCalled();
  });

  test("shows an empty state when search has no matching records", () => {
    renderRecords();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search medical records",
      }),
      { target: { value: "NoSuchRecord123" } }
    );

    expect(
      screen.getByText("No records available")
    ).toBeInTheDocument();
  });

  test("opens a record from the URL view parameter", () => {
    localStorage.setItem(
      "medilinkRecords",
      JSON.stringify([
        {
          id: 101,
          type: "Blood Test",
          doctor: "URL Doctor",
          doctorPhone: "9876543210",
          date: "2026-11-20",
          notes: "Opened from URL",
        },
      ])
    );

    renderRecords(["/?view=101"]);

    expect(
      screen.getByRole("heading", { name: "Medical Record" })
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("Opened from URL")
    ).toHaveLength(2);
  });
});
