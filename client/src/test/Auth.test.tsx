import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { getCurrentUser, login, logout } from "../api/auth";
import { getNotes } from "../api/notes";
import { AuthProvider } from "../context/AuthContext";
import AppThemeProvider from "../providers/AppThemeProvider";
import type { User } from "../types/types";

vi.mock("../api/auth", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}));

vi.mock("../api/notes", () => ({
  getNotes: vi.fn(),
}));

const user: User = {
  id: 1,
  email: "person@example.com",
  created_at: "2026-12-10T00:00:00.000Z",
};

const renderApp = (initialEntries = ["/"]) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false } },
        })
      }
    >
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AppThemeProvider>
            <App />
          </AppThemeProvider>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );

describe("Authentication routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    vi.mocked(getNotes).mockResolvedValue([]);
  });

  it("redirects unauthenticated dashboard visits to the landing page", async () => {
    renderApp(["/dashboard"]);

    expect(
      await screen.findByRole("heading", { name: "Welcome to Mini Portal" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "My Notes" })).not.toBeInTheDocument();
  });

  it("logs in and opens the protected dashboard", async () => {
    const userEventInstance = userEvent.setup();
    vi.mocked(login).mockResolvedValue(user);
    vi.mocked(getNotes).mockResolvedValue([]);
    renderApp(["/login"]);

    await userEventInstance.type(
      screen.getByRole("textbox", { name: "Email" }),
      user.email,
    );
    await userEventInstance.type(
      screen.getByLabelText("Password"),
      "correct-horse-battery",
    );
    await userEventInstance.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByRole("heading", { name: "My Notes" })).toBeInTheDocument();
    expect(login).toHaveBeenCalledOnce();
    expect(vi.mocked(login).mock.calls[0]?.[0]).toEqual({
      email: user.email,
      password: "correct-horse-battery",
    });
  });

  it("logs out and returns to the landing page", async () => {
    const userEventInstance = userEvent.setup();
    vi.mocked(getCurrentUser).mockResolvedValue(user);
    vi.mocked(logout).mockResolvedValue();
    vi.mocked(getNotes).mockResolvedValue([]);
    renderApp(["/dashboard"]);

    expect(await screen.findByRole("heading", { name: "My Notes" })).toBeInTheDocument();
    await userEventInstance.click(
      screen.getByRole("button", { name: "Log out" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Welcome to Mini Portal" }),
    ).toBeInTheDocument();
    expect(logout).toHaveBeenCalledOnce();
  });
});
