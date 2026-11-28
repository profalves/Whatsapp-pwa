import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges tailwind classes and drops falsy values", () => {
    expect(cn("p-2", "p-4", false, null, ["font-bold", undefined])).toBe(
      "p-4 font-bold"
    );
  });

  it("returns an empty string when called without classes", () => {
    expect(cn()).toBe("");
  });
});
