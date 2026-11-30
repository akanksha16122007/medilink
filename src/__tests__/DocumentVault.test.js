
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DocumentVault from "../Pagess/DocumentVault";

// Sample documents for testing.
const sampleDocuments = [
  {
    id: 1,
    name: "Blood Test",
    category: "Lab Report",
    fileName: "blood.pdf",
    fileType: "application/pdf",
    dataUrl: "data:application/pdf;base64,JVBERi0=",
    date: "11/30/2026",
  },
  {
    id: 2,
    name: "Doctor Prescription",
    category: "Prescription",
    fileName: "prescription.png",
    fileType: "image/png",
    dataUrl: "data:image/png;base64,aGVsbG8=",
    date: "11/30/2026",
  },
];

// Clear localStorage before every test.
beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("Document Vault Tests", () => {

  // TEST 1: Check whether the page loads correctly.
  test("renders the Document Vault and empty message", () => {
    render(<DocumentVault />);

    expect(
      screen.getByRole("heading", { name: "Document Vault" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Your document library is empty")
    ).toBeInTheDocument();

    expect(screen.getByText("0")).toBeInTheDocument();
  });

  // TEST 2: Check validation when document details are missing.
  test("shows an error when document name and file are missing", () => {
    const { container } = render(<DocumentVault />);

    // Submit the form without entering details.
    fireEvent.submit(container.querySelector("form"));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a document name and select a file."
    );
  });

  // TEST 3: Check whether a valid PDF can be uploaded and saved.
  test("uploads and saves a valid PDF document", async () => {
    render(<DocumentVault />);

    // Enter document name.
    fireEvent.change(screen.getByLabelText("Document name"), {
      target: { value: "Blood Test Report" },
    });

    // Select a PDF file.
    const file = new File(["sample PDF content"], "report.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(screen.getByLabelText("Document file"), {
      target: { files: [file] },
    });

    // Wait for FileReader to read the file.
    await waitFor(() => {
      expect(screen.getByText("report.pdf")).toBeInTheDocument();
    });

    // Submit the form.
    fireEvent.click(
      screen.getByRole("button", { name: /Add to records/i })
    );

    // Check success message.
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Document added successfully."
      );
    });

    // Check that the document appears on the page.
    expect(screen.getByText("Blood Test Report")).toBeInTheDocument();

    // Check that the document is saved in localStorage.
    const savedDocuments = JSON.parse(
      localStorage.getItem("medilink_vault")
    );

    expect(savedDocuments).toHaveLength(1);
    expect(savedDocuments[0].name).toBe("Blood Test Report");
    expect(savedDocuments[0].fileName).toBe("report.pdf");
  });

  // TEST 4: Check document searching.
  test("searches documents by name", () => {
    localStorage.setItem(
      "medilink_vault",
      JSON.stringify(sampleDocuments)
    );

    render(<DocumentVault />);

    const searchInput = screen.getByRole("searchbox", {
      name: "Search medical documents",
    });

    fireEvent.change(searchInput, {
      target: { value: "Blood Test" },
    });

    expect(screen.getByText("Blood Test")).toBeInTheDocument();
    expect(screen.queryByText("Doctor Prescription")).not.toBeInTheDocument();
  });

  // TEST 5: Check filtering by record category.
  test("filters documents by record type", () => {
    localStorage.setItem(
      "medilink_vault",
      JSON.stringify(sampleDocuments)
    );

    render(<DocumentVault />);

    fireEvent.change(
      screen.getByLabelText("Filter by record type"),
      { target: { value: "Prescription" } }
    );

    expect(screen.getByText("Doctor Prescription")).toBeInTheDocument();
    expect(screen.queryByText("Blood Test")).not.toBeInTheDocument();
  });

  // TEST 6: Check whether document preview opens and closes.
  test("opens and closes the document preview", () => {
    localStorage.setItem(
      "medilink_vault",
      JSON.stringify(sampleDocuments)
    );

    render(<DocumentVault />);

    // There are two View buttons, so select the first one.
    fireEvent.click(
      screen.getAllByRole("button", { name: "View" })[0]
    );

    // Check whether the preview opens.
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    expect(
  screen.getByRole("dialog").querySelector("#vault-preview-title")
).toHaveTextContent("Blood Test");

    // Close the preview.
    fireEvent.click(
      screen.getByRole("button", { name: "Close document preview" })
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  // TEST 7: Check document deletion after confirmation.
  test("deletes a document when the user confirms", async () => {
    localStorage.setItem(
      "medilink_vault",
      JSON.stringify(sampleDocuments)
    );

    // Confirm the deletion.
    jest.spyOn(window, "confirm").mockReturnValue(true);

    render(<DocumentVault />);

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Blood Test" })
    );

    // Check that the document is removed.
    await waitFor(() => {
      expect(screen.queryByText("Blood Test")).not.toBeInTheDocument();
    });

    // Check updated localStorage.
    const savedDocuments = JSON.parse(
      localStorage.getItem("medilink_vault")
    );

    expect(savedDocuments).toHaveLength(1);
    expect(savedDocuments[0].name).toBe("Doctor Prescription");
  });

  // TEST 8: Check that deletion is cancelled when the user rejects it.
  test("does not delete a document when the user cancels", () => {
    localStorage.setItem(
      "medilink_vault",
      JSON.stringify(sampleDocuments)
    );

    jest.spyOn(window, "confirm").mockReturnValue(false);

    render(<DocumentVault />);

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Blood Test" })
    );

    // The document should still be present.
    expect(screen.getByText("Blood Test")).toBeInTheDocument();

    const savedDocuments = JSON.parse(
      localStorage.getItem("medilink_vault")
    );

    expect(savedDocuments).toHaveLength(2);
  });

  // TEST 9: Check validation for unsupported file types.
  test("rejects unsupported file types", () => {
    render(<DocumentVault />);

    const invalidFile = new File(
      ["sample text"],
      "notes.txt",
      { type: "text/plain" }
    );

    fireEvent.change(screen.getByLabelText("Document file"), {
      target: { files: [invalidFile] },
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Choose a JPG, PNG, or PDF file."
    );
  });

});