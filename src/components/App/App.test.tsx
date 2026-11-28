import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("shows the click-to-chat form", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Zap Direto" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Envie mensagens pelo WhatsApp sem salvar o contato")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Adicionar número")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Informe um número de telefone para enviar uma mensagem pelo WhatsApp"
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send via whatsapp/i })
    ).toBeInTheDocument();
  });
});
