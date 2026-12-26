import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@features/home/home-page", () => ({
  HomePage: () => <div>Home Page</div>,
}));

vi.mock("@/features/redirect/redirect-page", () => ({
  RedirectPage: () => <div>Redirect Page</div>,
}));

/** Uses the real route table, so a change to the paths or to the fallback is caught here. */
describe("Application routes", () => {
  const open = async (path: string) => {
    vi.resetModules();
    window.history.pushState({}, "", path);
    const { Routes } = await import("./index");
    render(<Routes />);
  };

  it("should treat a single segment as a short code", async () => {
    await open("/abc123");

    expect(await screen.findByText("Redirect Page")).toBeInTheDocument();
  });

  it("should send an unknown path back home", async () => {
    await open("/some/unknown/path");

    expect(await screen.findByText("Home Page")).toBeInTheDocument();
    await waitFor(() => expect(window.location.pathname).toBe("/"));
  });
});
