import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Dashboard from "../pages/Dashboard";

describe("Dashboard", () => {
  it("renders the application heading", () => {
    render(<Dashboard />);

    expect(
      screen.getByRole("heading", { name: "Mini Portal" })
    ).toBeInTheDocument();
  });

  it("renders the welcome message", () => {
    render(<Dashboard />);

    expect(
      screen.getByText("Welcome to your personal notes portal.")
    ).toBeInTheDocument();
  });
});