import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddNumberForm } from "./AddNumberForm";

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe("AddNumberForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "open").mockImplementation(() => null);
  });

  it("formats a Brazilian number at each length boundary", () => {
    render(<AddNumberForm />);
    const phone = screen.getByLabelText("Phone number");

    fireEvent.change(phone, { target: { value: "1a" } });
    expect(phone).toHaveValue("1");

    fireEvent.change(phone, { target: { value: "11999" } });
    expect(phone).toHaveValue("(11) 999");

    fireEvent.change(phone, { target: { value: "1199998888" } });
    expect(phone).toHaveValue("(11) 99998-888");

    fireEvent.change(phone, { target: { value: "11999998888999" } });
    expect(phone).toHaveValue("(11) 99999-8888");
    expect(phone).toHaveAttribute("placeholder", "(11) 99999-9999");
  });

  it("asks for a phone number when the form is empty", () => {
    render(<AddNumberForm />);

    fireEvent.click(screen.getByRole("button", { name: /send via whatsapp/i }));

    expect(toast.error).toHaveBeenCalledWith(
      "Enter a phone number"
    );
    expect(window.open).not.toHaveBeenCalled();
  });

  it("rejects a Brazilian number that is too short", () => {
    render(<AddNumberForm />);
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "119999999" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send via whatsapp/i }));

    expect(toast.error).toHaveBeenCalledWith("Invalid phone number");
    expect(window.open).not.toHaveBeenCalled();
  });

  it("opens WhatsApp for a 10-digit Brazilian number without a message", () => {
    render(<AddNumberForm />);
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "1133334444" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send via whatsapp/i }));

    expect(window.open).toHaveBeenCalledWith(
      "https://wa.me/551133334444",
      "_blank"
    );
    expect(toast.success).toHaveBeenCalledWith(
      "Opening WhatsApp..."
    );
    expect(screen.getByLabelText("Phone number")).toHaveValue("");
    expect(screen.getByLabelText("Message (optional)")).toHaveValue("");
  });

  it("opens WhatsApp with the encoded message and then clears the form", () => {
    render(<AddNumberForm />);
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "11999998888" },
    });
    fireEvent.change(screen.getByLabelText("Message (optional)"), {
      target: { value: "Hello, test" },
    });

    expect(screen.getByText("11/1000 characters")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /send via whatsapp/i }));

    expect(window.open).toHaveBeenCalledWith(
      "https://wa.me/5511999998888?text=Hello%2C%20test",
      "_blank"
    );
    expect(screen.getByLabelText("Phone number")).toHaveValue("");
    expect(screen.getByLabelText("Message (optional)")).toHaveValue("");
    expect(screen.getByText("0/1000 characters")).toBeInTheDocument();
  });

  it("validates and sends a non-Brazilian number", async () => {
    const user = userEvent.setup();
    render(<AddNumberForm />);

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: /United States/ }));

    const phone = screen.getByLabelText("Phone number");
    expect(phone).toHaveAttribute("placeholder", "Enter the number");

    fireEvent.change(phone, { target: { value: "12ab3456" } });
    expect(phone).toHaveValue("123456");

    fireEvent.click(screen.getByRole("button", { name: /send via whatsapp/i }));
    expect(toast.error).toHaveBeenCalledWith("Invalid phone number");

    fireEvent.change(phone, { target: { value: "1234567" } });
    fireEvent.click(screen.getByRole("button", { name: /send via whatsapp/i }));

    expect(window.open).toHaveBeenCalledWith(
      "https://wa.me/11234567",
      "_blank"
    );
  });
});
