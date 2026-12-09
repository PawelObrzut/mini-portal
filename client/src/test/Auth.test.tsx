import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { getCurrentUser, login, logout } from "../api/auth";
import { AuthProvider } from "../context/AuthContext";
import AppThemeProvider from "../providers/AppThemeProvider";
import type { User } from "../types/types";

vi.mock("../api/auth", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}));

const user: User = {
  id: 1,
  email: "person@example.com",
  created_at: "2026-12-10T00:00:00.000Z",
};

const renderApp = (initialEntries = ["/"]) =>
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppThemeProvider>
          <App />
        </AppThemeProvider>
      </MemoryRouter>
    </AuthProvider>,
  );

describe("Authentication routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getCurrentUser).mockResolvedValue(null);
  });

  it("redirects unauthenticated dashboard visits to the landing page", async () => {
    renderApp(["/dashboard"]);

    expect(
      await screen.findByRole("heading", { name: "Welcome to Mini Portal" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Placeholder for notes")).not.toBeInTheDocument();
  });

  it("logs in and opens the protected dashboard", async () => {
    const userEventInstance = userEvent.setup();
    vi.mocked(login).mockResolvedValue(user);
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

    expect(await screen.findByText("Placeholder for notes")).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({
      email: user.email,
      password: "correct-horse-battery",
    });
  });

  it("logs out and returns to the landing page", async () => {
    const userEventInstance = userEvent.setup();
    vi.mocked(getCurrentUser).mockResolvedValue(user);
    vi.mocked(logout).mockResolvedValue();
    renderApp(["/dashboard"]);

    expect(await screen.findByText("Placeholder for notes")).toBeInTheDocument();
    await userEventInstance.click(
      screen.getByRole("button", { name: "Log out" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Welcome to Mini Portal" }),
    ).toBeInTheDocument();
    expect(logout).toHaveBeenCalledOnce();
  });
});
