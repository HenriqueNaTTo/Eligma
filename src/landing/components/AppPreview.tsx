import { cn } from "@/lib/utils";

export type PreviewVariant = "game" | "web" | "mobile";

export interface PreviewLabels {
  label: string;
  game: string;
  web: string;
  mobile: string;
  layers: string;
  canvas: string;
  inspector: string;
  export: string;
  layerNames: string[];
  webNav: string[];
  webTitle: string;
  webSubtitle: string;
  webCta: string;
  webSecondary: string;
}

export function AppPreview({ variant, labels }: { variant: PreviewVariant; labels: PreviewLabels }) {
  return (
    <div className="landing-preview-frame relative w-full overflow-hidden border border-border bg-card shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]">
      <div className="flex h-7 items-center gap-1.5 border-b border-border bg-[#0d1016] px-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
        <span className="ml-1 text-[8px] text-muted-foreground">eligma — {labels.label}</span>
        <span className="ml-auto text-[8px] text-muted-foreground">100%</span>
      </div>
      <div className="flex h-[340px] text-[8px] sm:h-[380px]">
        <aside className="hidden w-[118px] shrink-0 flex-col border-r border-border bg-[#0f1218] sm:flex">
          <div className="border-b border-border px-2 py-1.5 text-[8px] font-semibold uppercase tracking-wider text-muted-foreground">
            {labels.layers}
          </div>
          <div className="space-y-0.5 p-1">
            {labels.layerNames.map((layer, index) => (
              <div
                key={layer}
                className={cn(
                  "flex items-center gap-1 px-1 py-1",
                  index === 3 ? "bg-primary/15 text-foreground" : "text-muted-foreground",
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", index === 3 ? "bg-primary" : "bg-muted-foreground/40")} />
                <span className="truncate">{layer}</span>
              </div>
            ))}
          </div>
          <div className="mt-auto border-t border-border px-2 py-1 text-[7px] text-muted-foreground">
            1920 × 1080
          </div>
        </aside>

        <div className="landing-canvas relative min-w-0 flex-1 overflow-hidden p-3 sm:p-5">
          {variant === "game" ? (
            <GameCanvas />
          ) : variant === "web" ? (
            <WebCanvas labels={labels} />
          ) : (
            <MobileCanvas />
          )}
          <div className="absolute bottom-2 left-2 flex items-center gap-1">
            <span className="border border-border bg-popover/90 px-1 py-0.5 text-[7px] text-muted-foreground">72%</span>
            <span className="border border-border bg-popover/90 px-1 py-0.5 text-[7px] text-muted-foreground">1920 × 1080</span>
          </div>
          <div className="absolute right-2 top-2 flex items-center gap-1">
            <span className="border border-primary/40 bg-primary/15 px-1 py-0.5 text-[7px] text-primary">Auto-layout</span>
            <span className="border border-border bg-popover/90 px-1 py-0.5 text-[7px] text-muted-foreground">Safe area</span>
          </div>
        </div>

        <aside className="hidden w-[104px] shrink-0 flex-col border-l border-border bg-[#0f1218] md:flex">
          <div className="border-b border-border px-2 py-1.5 text-[8px] font-semibold uppercase tracking-wider text-muted-foreground">
            {labels.inspector}
          </div>
          <div className="space-y-1 p-2">
            <div className="flex items-center justify-between text-[7px] text-muted-foreground">
              <span>X</span>
              <span className="border border-border bg-background px-1 py-0.5 text-foreground">48</span>
            </div>
            <div className="flex items-center justify-between text-[7px] text-muted-foreground">
              <span>Y</span>
              <span className="border border-border bg-background px-1 py-0.5 text-foreground">96</span>
            </div>
            <div className="flex items-center justify-between text-[7px] text-muted-foreground">
              <span>W</span>
              <span className="border border-border bg-background px-1 py-0.5 text-foreground">392</span>
            </div>
            <div className="flex items-center justify-between text-[7px] text-muted-foreground">
              <span>H</span>
              <span className="border border-border bg-background px-1 py-0.5 text-foreground">140</span>
            </div>
            <div className="mt-1 border-t border-border pt-1 text-[7px] text-muted-foreground">Preenchimento</div>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 border border-border bg-[#0d1727]" />
              <span className="text-[7px]">#0D1727</span>
            </div>
            <div className="mt-1 border-t border-border pt-1 text-[7px] text-muted-foreground">Borda</div>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 border border-[#233a59] bg-transparent" />
              <span className="text-[7px]">#233A59 · 1</span>
            </div>
          </div>
          <div className="mt-auto border-t border-border p-1.5">
            <span className="block bg-primary px-2 py-1 text-center text-[8px] font-medium text-primary-foreground">
              {labels.export}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function GameCanvas() {
  return (
    <div className="relative mx-auto aspect-video w-full max-w-[560px] overflow-hidden border border-[#233a59] bg-[#070b10]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_20%,#122a44,transparent_55%)]" />
      <div className="absolute inset-x-0 top-0 flex h-[9%] items-center justify-between border-b border-[#1b2b45] bg-[#0b1220]/90 px-2">
        <span className="text-[6px] font-bold tracking-widest text-[#9fc3ea]">ELIGMA // SETOR 07</span>
        <span className="text-[5px] text-[#7f9bbd]">● ONLINE 144 FPS</span>
      </div>
      <div className="absolute left-[3%] top-[13%] flex w-[30%] items-center gap-1.5 border border-[#233a59] bg-[#0d1727] p-1.5">
        <span className="h-6 w-6 rounded-full bg-[linear-gradient(135deg,#38bdf8,#6366f1)]" />
        <span className="flex-1">
          <span className="block text-[6px] font-bold tracking-wider text-[#e0f2fe]">ARIA VOSS</span>
          <span className="mt-0.5 block h-1 w-[80%] rounded-sm bg-[#ef4444]" />
          <span className="mt-0.5 block h-0.5 w-[70%] rounded-sm bg-[#38bdf8]" />
        </span>
      </div>
      <div className="absolute right-[3%] top-[13%] h-[16%] w-[20%] border border-[#233a59] bg-[#0a1422]">
        <div className="border-b border-[#1b2b45] px-1 py-0.5 text-[5px] tracking-widest text-[#9fc3ea]">MINIMAPA</div>
        <div className="relative h-full">
          <span className="absolute left-[20%] top-[30%] h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
          <span className="absolute left-[45%] top-[45%] h-2 w-3 bg-[#10253a]" />
          <span className="absolute left-[65%] top-[25%] h-1 w-2 bg-[#10253a]" />
        </div>
      </div>
      <div className="absolute left-1/2 top-[46%] h-3 w-3 -translate-x-1/2 rounded-full border border-[#e2f5ff]/80" />
      <div className="absolute inset-x-0 bottom-[10%] flex items-center justify-center gap-1">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <span
            key={index}
            className={cn(
              "grid h-6 w-6 place-items-center border text-[5px]",
              index === 0 ? "border-[#38bdf8] bg-[#16324f]" : "border-[#233a59] bg-[#0e1a2a]",
            )}
          >
            {index + 1}
          </span>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[4%] flex items-center justify-center">
        <span className="rounded-full border border-border/30 bg-black/40 px-2 py-0.5 text-[5px] text-[#7f9bbd]">
          WASD mover · E interagir · Q habilidade
        </span>
      </div>
    </div>
  );
}

function WebCanvas({ labels }: { labels: PreviewLabels }) {
  return (
    <div className="mx-auto w-full max-w-[560px] overflow-hidden border border-border bg-[#0b0d12]">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 bg-[#3b82f6]" />
          <span className="text-[7px] font-semibold">Eligma</span>
        </div>
        <div className="flex gap-2 text-[6px] text-muted-foreground">
          {labels.webNav.slice(0, 3).map((item) => (
            <span key={item}>{item}</span>
          ))}
          <span className="bg-[#3b82f6] px-1.5 py-0.5 text-white">{labels.webNav[3]}</span>
        </div>
      </div>
      <div className="grid grid-cols-[1.1fr_0.9fr] gap-3 px-3 py-4">
        <div>
          <span className="text-[5px] font-semibold uppercase tracking-[0.2em] text-[#60a5fa]">{labels.web}</span>
          <p className="mt-1 text-[14px] font-bold leading-tight text-white">{labels.webTitle}</p>
          <p className="mt-1 text-[6px] leading-relaxed text-muted-foreground">{labels.webSubtitle}</p>
          <div className="mt-2 flex gap-1">
            <span className="bg-[#3b82f6] px-2 py-1 text-[6px] font-medium text-white">{labels.webCta}</span>
            <span className="border border-border px-2 py-1 text-[6px]">{labels.webSecondary}</span>
          </div>
        </div>
        <div className="border border-border bg-[#12151c] p-1.5">
          <div className="flex gap-1 border-b border-border pb-1">
            <span className="h-1 w-1 rounded-full bg-red-500" />
            <span className="h-1 w-1 rounded-full bg-amber-500" />
            <span className="h-1 w-1 rounded-full bg-emerald-500" />
          </div>
          <div className="mt-1 space-y-1">
            <div className="h-2 w-3/4 bg-[#233044]" />
            <div className="h-2 w-1/2 bg-[#1a2230]" />
            <div className="mt-1 h-8 border border-[#2a3a50] bg-[#0c1420]" />
            <div className="flex gap-1">
              <div className="h-5 flex-1 border border-[#2a3a50] bg-[#101d2d]" />
              <div className="h-5 flex-1 border border-[#2a3a50] bg-[#101d2d]" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5 border-t border-border px-3 py-2">
        {[0, 1, 2].map((index) => (
          <div key={index} className="border border-border bg-[#11151d] p-1.5">
            <div className="h-1.5 w-2/3 bg-[#2a3445]" />
            <div className="mt-1 h-1 w-full bg-[#1c2431]" />
            <div className="mt-0.5 h-1 w-4/5 bg-[#1c2431]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileCanvas() {
  return (
    <div className="mx-auto h-[300px] w-[150px] overflow-hidden rounded-[14px] border-2 border-[#2b3546] bg-[#0b0f14] p-1.5 shadow-2xl">
      <div className="flex items-center justify-between text-[5px] text-muted-foreground">
        <span>9:41</span>
        <span>●●● 5G</span>
      </div>
      <div className="mt-2 flex items-center gap-1">
        <span className="h-5 w-5 rounded-full bg-[linear-gradient(135deg,#22d3ee,#6366f1)]" />
        <span>
          <span className="block text-[6px] font-semibold">Bom dia, Elias</span>
          <span className="block text-[5px] text-emerald-400">sincronizado</span>
        </span>
      </div>
      <div className="mt-2 border border-[#22344b] bg-[#111a27] p-2">
        <span className="text-[4px] tracking-widest text-[#7f9bbd]">SALDO</span>
        <p className="mt-0.5 text-[11px] font-bold text-white">R$ 12.480</p>
        <p className="text-[4px] text-emerald-400">+8,2% este mês</p>
      </div>
      <div className="mt-1.5 grid grid-cols-3 gap-1">
        {["Enviar", "Receber", "Investir"].map((label, index) => (
          <div key={label} className="border border-[#22344b] bg-[#111a27] p-1 text-center">
            <span
              className="mx-auto block h-3 w-3 rounded-full"
              style={{ backgroundColor: ["#3b82f6", "#22c55e", "#a855f7"][index] }}
            />
            <span className="mt-0.5 block text-[4px] text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 space-y-1">
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex items-center gap-1 border border-[#1c2a3a] bg-[#111a27] p-1">
            <span className="h-3 w-3 rounded-full bg-[#38bdf8]/70" />
            <span className="flex-1">
              <span className="block h-1 w-3/4 bg-[#2a3445]" />
              <span className="mt-0.5 block h-0.5 w-1/2 bg-[#1c2431]" />
            </span>
            <span className="h-1 w-3 bg-emerald-400/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
