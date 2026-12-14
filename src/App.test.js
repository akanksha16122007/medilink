import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "./App";

test("renders MediLink application", () => {
  render(<App />);

  expect(screen.getAllByText("MediLink").length).toBeGreaterThan(0);
});