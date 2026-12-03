import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LandingApp } from "./LandingApp";

function go(hash: string) {
  window.location.hash = hash;
  fireEvent(window, new Event("hashchange"));
}

describe("site do Eligma", () => {
  beforeEach(() => {
    window.localStorage?.clear();
    window.location.hash = "";
    document.documentElement.className = "dark";
  });

  it("mostra o hero, navega e abre a documentação", async () => {
    render(<LandingApp />);
    expect(screen.getAllByText(/Desenhe a interface/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Eligma").length).toBeGreaterThan(0);

    go("#templates");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Templates para jogos e sites" })).toBeInTheDocument();
    });

    go("#documentacao/exportacao");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Exportação" })).toBeInTheDocument();
    });
    expect(screen.getByText(/O atlas JSON lista cada camada/)).toBeInTheDocument();

    go("#documentacao/atualizacoes");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "O que mudou" })).toBeInTheDocument();
    });
  });

  it("troca o idioma do site", async () => {
    render(<LandingApp />);
    const localeSelect = screen.getByLabelText("Idioma");
    fireEvent.change(localeSelect, { target: { value: "en" } });
    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Draw the interface.");
    });
    expect(screen.getByRole("button", { name: "Home" })).toBeTruthy();
  });

  it("abre a página de downloads", async () => {
    render(<LandingApp />);
    go("#downloads");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Baixe o Eligma" })).toBeInTheDocument();
    });
    expect(screen.getAllByText("Windows 10/11").length).toBeGreaterThan(0);
  });
});
