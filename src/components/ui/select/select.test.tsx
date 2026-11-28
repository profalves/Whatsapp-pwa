import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

function Example({
  position = "popper",
  size,
}: {
  position?: "popper" | "item-aligned";
  size?: "default" | "sm";
}) {
  return (
    <Select>
      <SelectTrigger size={size} aria-label="Country">
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent position={position}>
        <SelectItem value="br">Brazil</SelectItem>
        <SelectItem value="pt">Portugal</SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("uses the popper layout and the default trigger size", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole("combobox", { name: "Country" }));

    expect(await screen.findByRole("option", { name: "Brazil" })).toBeInTheDocument();
  });

  it("uses the item-aligned layout and the small trigger", async () => {
    const user = userEvent.setup();
    render(<Example position="item-aligned" size="sm" />);

    await user.click(screen.getByRole("combobox", { name: "Country" }));

    expect(await screen.findByRole("option", { name: "Portugal" })).toBeInTheDocument();
  });
});
