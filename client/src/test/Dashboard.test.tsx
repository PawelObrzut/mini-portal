import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNote, getNotes } from "../api/notes";
import Dashboard from "../pages/Dashboard";
import type { Note } from "../schema/note.schema";

vi.mock("../api/notes", () => ({
  createNote: vi.fn(),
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

  it("displays notes when their optional category and content are absent", async () => {
    vi.mocked(getNotes).mockResolvedValue([
      {
        ...notes[0],
        content: null,
        category: null,
      },
    ]);
    renderDashboard();

    expect(
      await screen.findByRole("heading", { name: "Plan the week" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Praca")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Review project milestones"),
    ).not.toBeInTheDocument();
  });

  it("creates a note when only its title is provided", async () => {
    const user = userEvent.setup();
    vi.mocked(getNotes).mockResolvedValue([]);
    vi.mocked(createNote).mockResolvedValue(notes[0]);
    renderDashboard();

    await user.click(screen.getByRole("button", { name: "Add note" }));
    await user.type(screen.getByRole("textbox", { name: "Title" }), "Quick note");
    await user.click(screen.getByRole("button", { name: "Create note" }));

    await waitFor(() => {
      expect(createNote).toHaveBeenCalledOnce();
      expect(vi.mocked(createNote).mock.calls[0]?.[0]).toMatchObject({
        title: "Quick note",
      });
    });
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