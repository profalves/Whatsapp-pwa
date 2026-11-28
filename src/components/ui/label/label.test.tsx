import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Label } from "./label";

describe("Label", () => {
  it("associates the text with a field", () => {
    render(
      <>
        <Label htmlFor="phone">Phone</Label>
        <input id="phone" />
      </>
    );

    expect(screen.getByLabelText("Phone")).toBeInTheDocument();
  });
});
