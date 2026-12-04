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
  });

  it("lista a documentação em cards e filtra por termo", async () => {
    render(<LandingApp />);
    go("#documentacao");
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "A documentação inteira, dentro do site." }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("docs/EXPORT.md")).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Filtrar por assunto ou termo técnico"), {
      target: { value: "atalho" },
    });
    expect(screen.getByText("docs/SHORTCUTS.md")).toBeInTheDocument();
    expect(screen.queryByText("docs/EXPORT.md")).toBeNull();
  });

  it("abre a aba de atualizações e mantém o link antigo funcionando", async () => {
    render(<LandingApp />);

    go("#atualizacoes");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "O que mudou" })).toBeInTheDocument();
    });
    expect(screen.getByText("Próximo release em preparação")).toBeInTheDocument();
    expect(screen.getByText("Primeira versão pública")).toBeInTheDocument();

    go("#documentacao/atualizacoes");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "O que mudou" })).toBeInTheDocument();
    });
  });

  it("troca o idioma pelo seletor do cabeçalho", async () => {
    render(<LandingApp />);
    fireEvent.click(screen.getByLabelText("Idioma"));
    fireEvent.click(screen.getByRole("option", { name: /English/ }));
    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Draw the interface.");
    });
    expect(screen.getByRole("button", { name: "Home" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /English/ })).toBeNull();
  });

  it("abre a página de downloads", async () => {
    render(<LandingApp />);
    go("#downloads");
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Baixe uma vez. Funcione para sempre." }),
      ).toBeInTheDocument();
    });
    expect(screen.getAllByText("Windows 10/11").length).toBeGreaterThan(0);
    expect(screen.getByText("Instaladores não assinados")).toBeInTheDocument();
  });

  it("monta a issue do GitHub a partir do formulário de contato", async () => {
    render(<LandingApp />);
    go("#contato");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Fale direto com o projeto." })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Resumo em uma linha"), {
      target: { value: "Canvas travou" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Conte o que aconteceu/), {
      target: { value: "Passos: abrir e mover" },
    });

    const href = screen.getByRole("link", { name: /Abrir issue no GitHub/ }).getAttribute("href") ?? "";
    const decoded = decodeURIComponent(href);
    expect(decoded).toContain("issues/new");
    expect(decoded).toContain("[Bug] Canvas travou");
    expect(decoded).toContain("Passos: abrir e mover");
  });
});
