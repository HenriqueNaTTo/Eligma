import { useEffect } from "react";
import { useEligmaStore } from "@/core/store";

/** Aplica tema, acento e preferências de animação no <html>. */
export function useTheme(): void {
  const theme = useEligmaStore((state) => state.settings.theme);
  const accent = useEligmaStore((state) => state.settings.accent);
  const animations = useEligmaStore((state) => state.settings.animations);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
    };
    apply();
    if (theme !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
  }, [accent]);

  useEffect(() => {
    document.documentElement.dataset.animations = animations ? "on" : "off";
  }, [animations]);
}
