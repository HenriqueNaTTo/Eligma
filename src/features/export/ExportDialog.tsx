import { useEffect, useMemo, useState } from "react";
import { Download, FileCode2, FileJson, Image as ImageIcon, Layers, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useActivePage, useEligmaStore } from "@/core/store";
import { saveFile } from "@/core/export/download";
import { frameToSvg } from "@/core/export/svg";
import { frameToHtml, frameToTailwind } from "@/core/export/html";
import { frameToAtlasJson } from "@/core/export/atlas";
import { serializeDocument } from "@/core/domain/migrations";
import { frameToPng } from "./png";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Format = "png" | "svg" | "html" | "tailwind" | "atlas" | "json";

const FORMATS: { id: Format; label: string; description: string; icon: typeof ImageIcon }[] = [
  { id: "png", label: "PNG", description: "Imagem raster com escala 1×–4×.", icon: ImageIcon },
  { id: "svg", label: "SVG", description: "Vetor editável, ideal para web e UI.", icon: Layers },
  { id: "html", label: "HTML + CSS", description: "Página autônoma com estilos inline.", icon: FileCode2 },
  { id: "tailwind", label: "Tailwind", description: "HTML com classes utilitárias e CDN.", icon: FileCode2 },
  { id: "atlas", label: "Atlas + 9-slice", description: "JSON com retângulos para Godot/Unity.", icon: FileJson },
  { id: "json", label: "Projeto JSON", description: "Documento completo do Eligma.", icon: FileJson },
];

export function ExportDialog() {
  const open = useEligmaStore((state) => state.exportOpen);
  const setOpen = useEligmaStore((state) => state.setExportOpen);
  const doc = useEligmaStore((state) => state.doc);
  const selection = useEligmaStore((state) => state.selection);
  const page = useActivePage();
  const [format, setFormat] = useState<Format>("png");
  const [frameId, setFrameId] = useState("");
  const [scale, setScale] = useState(2);
  const [transparent, setTransparent] = useState(false);
  const [busy, setBusy] = useState(false);

  const frames = useMemo(
    () => page.rootIds.map((id) => page.nodes[id]).filter((node) => node?.type === "frame"),
    [page.rootIds, page.nodes],
  );

  useEffect(() => {
    if (!open) return;
    const selectedFrame = selection
      .map((id) => page.nodes[id])
      .find((node) => node?.type === "frame");
    if (selectedFrame) setFrameId(selectedFrame.id);
    else if (frames[0]) setFrameId(frames[0].id);
    else setFrameId("");
  }, [open, page.nodes, selection, frames]);

  const currentFrame = page.nodes[frameId] ?? null;

  const run = async () => {
    if (!currentFrame && format !== "json") {
      toast.error("Selecione um frame para exportar");
      return;
    }
    setBusy(true);
    try {
      if (format === "json") {
        const path = await saveFile(`${doc.name}.json`, serializeDocument(doc), [
          { name: "JSON", extensions: ["json"] },
        ]);
        if (path) toast.success("Projeto exportado");
        return;
      }
      const name = currentFrame?.name ?? "eligma";
      if (format === "png") {
        const blob = await frameToPng(doc, frameId, { scale, transparent });
        const path = await saveFile(`${name}.png`, blob, [{ name: "PNG", extensions: ["png"] }]);
        if (path) toast.success(`PNG exportado em ${scale}×`);
      } else if (format === "svg") {
        const svg = frameToSvg(doc, frameId);
        const path = await saveFile(`${name}.svg`, svg, [{ name: "SVG", extensions: ["svg"] }]);
        if (path) toast.success("SVG exportado");
      } else if (format === "html") {
        const html = frameToHtml(doc, frameId);
        const path = await saveFile(`${name}.html`, html, [{ name: "HTML", extensions: ["html"] }]);
        if (path) toast.success("HTML + CSS exportado");
      } else if (format === "tailwind") {
        const html = frameToTailwind(doc, frameId);
        const path = await saveFile(`${name}-tailwind.html`, html, [{ name: "HTML", extensions: ["html"] }]);
        if (path) toast.success("HTML com Tailwind exportado");
      } else if (format === "atlas") {
        const json = frameToAtlasJson(doc, frameId);
        const path = await saveFile(`${name}.atlas.json`, json, [{ name: "JSON", extensions: ["json"] }]);
        if (path) toast.success("Atlas exportado");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha na exportação");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Exportar</DialogTitle>
          <DialogDescription>
            Gere imagens, código ou metadados a partir de um frame. Os assets de imagem são embutidos.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Frame
            </label>
            <select
              value={frameId}
              onChange={(event) => setFrameId(event.target.value)}
              className="h-8 w-full border border-input bg-background px-2 text-xs"
            >
              {frames.length === 0 ? <option value="">Nenhum frame</option> : null}
              {frames.map((frame) => (
                <option key={frame.id} value={frame.id}>
                  {frame.name} · {Math.round(frame.width)}×{Math.round(frame.height)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Formato
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {FORMATS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormat(item.id)}
                    className={cn(
                      "flex items-start gap-2 border p-2 text-left",
                      format === item.id
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:border-primary/40",
                    )}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0">
                      <span className="block text-[11px] font-medium">{item.label}</span>
                      <span className="block text-[9px] leading-snug text-muted-foreground">{item.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {format === "png" ? (
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Escala
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setScale(value)}
                      className={cn(
                        "h-7 flex-1 border text-[10px]",
                        scale === value
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background text-muted-foreground",
                      )}
                    >
                      {value}×
                    </button>
                  ))}
                </div>
              </div>
              <label className="mt-4 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={transparent}
                  onChange={(event) => setTransparent(event.target.checked)}
                  className="accent-[hsl(var(--primary))]"
                />
                Fundo transparente
              </label>
            </div>
          ) : null}

          {currentFrame ? (
            <p className="text-[9px] text-muted-foreground">
              Saída: {Math.round(currentFrame.width * (format === "png" ? scale : 1))} ×{" "}
              {Math.round(currentFrame.height * (format === "png" ? scale : 1))} px
              {format === "atlas" ? " · sprites com pivô central e 9-slice pelos raios" : ""}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={() => void run()} disabled={busy}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            Exportar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
