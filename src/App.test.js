import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders MediLink application", () => {
  render(<App />);

  expect(
    screen.getByText("MediLink")
  ).toBeInTheDocument();
});