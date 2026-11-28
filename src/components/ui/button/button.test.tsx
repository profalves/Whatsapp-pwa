import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders a button", () => {
    render(<Button>Send</Button>);

    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
  });

  it("renders the child element when asChild is set", () => {
    render(
      <Button asChild>
        <a href="/chat">Open</a>
      </Button>
    );

    expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute(
      "href",
      "/chat"
    );
  });
});
