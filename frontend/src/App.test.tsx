import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

/** Renders the whole application, with its real providers and router, to check that it opens on the home page. */
describe("App", () => {
  it("should open on the shortening form", () => {
    render(<App />);

    expect(
      screen.getByPlaceholderText("Paste your long URL here"),
    ).toBeInTheDocument();
  });
});
