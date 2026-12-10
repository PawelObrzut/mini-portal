import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";
import AppThemeProvider from "../providers/AppThemeProvider";
import { getCurrentUser } from "../api/auth";

vi.mock("../api/auth", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}));

const THEME_STORAGE_KEY = "mini-portal-theme";

const renderApp = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false } },
        })
      }
    >
      <AuthProvider>
        <MemoryRouter>
          <AppThemeProvider>
            <App />
          </AppThemeProvider>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );

describe("Mini Portal application layout", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(getCurrentUser).mockResolvedValue(null);
  });

  it("renders the landing page content and the default light theme control", () => {
    renderApp();

    expect(
      screen.getByRole("heading", { name: "Welcome to Mini Portal" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Your personal notes, all in one place."),
    ).toBeInTheDocument();

    const themeSwitch = screen.getByRole("switch", {
      name: "Toggle dark theme",
    });
    expect(themeSwitch).not.toBeChecked();
    expect(screen.getByText("Light")).toBeInTheDocument();
  });

  it("changes the theme control to dark mode when switched on", async () => {
    const user = userEvent.setup();
    renderApp();

    const themeSwitch = screen.getByRole("switch", {
      name: "Toggle dark theme",
    });
    await user.click(themeSwitch);

    expect(themeSwitch).toBeChecked();
    expect(screen.getByText("Dark")).toBeInTheDocument();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("restores the selected dark theme after the app is remounted", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await user.click(
      screen.getByRole("switch", { name: "Toggle dark theme" }),
    );
    unmount();
    renderApp();

    expect(
      screen.getByRole("switch", { name: "Toggle dark theme" }),
    ).toBeChecked();
    expect(screen.getByText("Dark")).toBeInTheDocument();
  });
});
