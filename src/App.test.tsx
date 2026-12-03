import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { useEligmaStore } from "@/core/store";

describe("app do Eligma", () => {
  it("inicia, aplica um template e desfaz", async () => {
    window.location.hash = "";
    render(<App />);

    await waitFor(
      () => {
        expect(screen.getByText("Comece com um template")).toBeInTheDocument();
      },
      { timeout: 6000 },
    );

    const card = screen.getByRole("button", { name: /HUD de jogo/i });
    fireEvent.click(card);

    await waitFor(() => {
      const doc = useEligmaStore.getState().doc;
      expect(doc.pages.some((page) => page.rootIds.length > 0)).toBe(true);
    });

    const beforeUndo = useEligmaStore.getState().doc.pages[0].rootIds.length;
    expect(beforeUndo).toBeGreaterThan(0);

    act(() => {
      useEligmaStore.getState().undo();
    });
    expect(useEligmaStore.getState().doc.pages[0].rootIds.length).toBe(0);
  });
});
