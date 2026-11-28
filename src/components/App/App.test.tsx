import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("shows the click-to-chat form", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "WhatsApp PWA" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Send a message to a phone number")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send via whatsapp/i })
    ).toBeInTheDocument();
  });
});
