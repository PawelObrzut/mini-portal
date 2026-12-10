import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getNotes } from "../api/notes";
import Dashboard from "../pages/Dashboard";
import type { Note } from "../types/types";

vi.mock("../api/notes", () => ({
  getNotes: vi.fn(),
}));

const notes: Note[] = [
  {
    id: 1,
    title: "Plan the week",
    content: "Review project milestones",
    category: "Praca",
    created_at: "2026-12-10 08:00:00",
    updated_at: "2026-12-10 08:00:00",
  },
];

const renderDashboard = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false } },
        })
      }
    >
      <Dashboard />
    </QueryClientProvider>,
  );

describe("Dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays notes with their category and content", async () => {
    vi.mocked(getNotes).mockResolvedValue(notes);
    renderDashboard();

    expect(
      await screen.findByRole("heading", { name: "Notes:" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Plan the week" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Praca")).toBeInTheDocument();
    expect(screen.getByText("Review project milestones")).toBeInTheDocument();
  });

  it("shows an empty state when there are no notes", async () => {
    vi.mocked(getNotes).mockResolvedValue([]);
    renderDashboard();

    expect(
      await screen.findByText("You haven't created any notes yet."),
    ).toBeInTheDocument();
  });

  it("shows an error when notes cannot be retrieved", async () => {
    vi.mocked(getNotes).mockRejectedValue(new Error("Service unavailable."));
    renderDashboard();

    expect(
      await screen.findByText("Service unavailable."),
    ).toBeInTheDocument();
  });
});