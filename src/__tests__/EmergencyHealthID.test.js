import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import EmergencyHealthID from "../Components/EmergencyHealthID";

// Mock QR code library to avoid TextEncoder issues in Jest
jest.mock("react-qr-code", () => {
  return function MockQRCode() {
    return <svg data-testid="mock-qr-code" />;
  };
});

const LocationDisplay = () => {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
};

const renderEmergencyHealthID = (initialEntry = "/emergency-id") => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/emergency-id" element={<EmergencyHealthID />} />
        <Route path="/profile" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("EmergencyHealthID Component", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("renders the Emergency Health ID heading", () => {
    renderEmergencyHealthID();

    expect(
      screen.getByRole("heading", {
        name: "Your Emergency Health ID",
      }),
    ).toBeInTheDocument();
  });

  test("renders the QR code", () => {
    renderEmergencyHealthID();

    expect(screen.getByTestId("mock-qr-code")).toBeInTheDocument();
  });

  test("displays the QR code scanning instruction", () => {
    renderEmergencyHealthID();

    expect(
      screen.getByText("Scan this QR Code to view your Emergency Health ID"),
    ).toBeInTheDocument();
  });

  test("displays the link to the secure Health Profile", () => {
    renderEmergencyHealthID();

    expect(
      screen.getByRole("link", {
        name: /Linked to your secure Health Profile/i,
      }),
    ).toBeInTheDocument();
  });

  test("navigates to the profile page when the Health Profile link is clicked", () => {
    renderEmergencyHealthID();

    fireEvent.click(
      screen.getByRole("link", {
        name: /Linked to your secure Health Profile/i,
      }),
    );

    expect(screen.getByTestId("location")).toHaveTextContent("/profile");
  });

  test("renders the Download QR Code button", () => {
    renderEmergencyHealthID();

    expect(
      screen.getByRole("button", {
        name: /Download QR Code/i,
      }),
    ).toBeInTheDocument();
  });

  test("renders the Print ID button", () => {
    renderEmergencyHealthID();

    expect(
      screen.getByRole("button", {
        name: /Print ID/i,
      }),
    ).toBeInTheDocument();
  });

  test("opens the print page in a new tab when Print ID is clicked", () => {
    const mockOpen = jest.spyOn(window, "open").mockImplementation(() => null);

    renderEmergencyHealthID();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Print ID/i,
      }),
    );

    expect(mockOpen).toHaveBeenCalledWith("/emergency-id?print=true", "_blank");
  });

  test("triggers the QR code download flow when Download QR Code is clicked", () => {
    const mockSerialize = jest.fn().mockReturnValue("<svg></svg>");

    global.XMLSerializer = jest.fn(() => ({
      serializeToString: mockSerialize,
    }));

    const mockDrawImage = jest.fn();

    jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: mockDrawImage,
    });

    jest
      .spyOn(HTMLCanvasElement.prototype, "toDataURL")
      .mockReturnValue("data:image/png;base64,mock-data");

    const mockClick = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    class MockImage {
      width = 180;
      height = 180;
      onload = null;

      set src(value) {
        this._src = value;

        if (this.onload) {
          this.onload();
        }
      }

      get src() {
        return this._src;
      }
    }

    global.Image = MockImage;

    renderEmergencyHealthID();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Download QR Code/i,
      }),
    );

    expect(mockSerialize).toHaveBeenCalled();
    expect(mockDrawImage).toHaveBeenCalled();
    expect(mockClick).toHaveBeenCalled();
  });
});
