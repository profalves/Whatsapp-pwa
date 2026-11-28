import { beforeEach, describe, expect, it, vi } from "vitest";

const render = vi.fn();

vi.mock("react-dom/client", () => ({
  createRoot: vi.fn(() => ({ render })),
}));

describe("main", () => {
  beforeEach(async () => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';
    render.mockClear();
    const { createRoot } = await import("react-dom/client");
    vi.mocked(createRoot).mockClear();
  });

  it("mounts the app on the root element", async () => {
    await import("./main");
    const { createRoot } = await import("react-dom/client");

    expect(createRoot).toHaveBeenCalledWith(document.getElementById("root"));
    expect(render).toHaveBeenCalledTimes(1);
  });

  it("throws when the root element is missing", async () => {
    document.body.innerHTML = "";

    await expect(import("./main")).rejects.toThrow(
      "Root element #root was not found"
    );
  });
});
