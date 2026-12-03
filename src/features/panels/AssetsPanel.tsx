import { useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore, useActivePage } from "@/core/store";
import { createImage } from "@/core/domain/factories";
import { fromViewport } from "@/core/domain/geometry";
import { persistenceService } from "@/core/persistence/service";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";

export function AssetsPanel() {
  const doc = useEligmaStore((state) => state.doc);
  const viewport = useEligmaStore((state) => state.viewport);
  const page = useActivePage();
  const updateDoc = useEligmaStore((state) => state.updateDoc);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const [busy, setBusy] = useState(false);

  const assets = Object.values(doc.assets);

  const importImage = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const asset = await persistenceService.importImage();
      if (!asset) return;
      updateDoc((draft) => {
        draft.assets[asset.id] = asset;
      });
      toast.success("Imagem adicionada aos assets");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha ao importar imagem");
    } finally {
      setBusy(false);
    }
  };

  const insertAsset = (assetId: string) => {
    const asset = doc.assets[assetId];
    if (!asset) return;
    const world = fromViewport(viewport, { x: 320, y: 240 });
    const maxWidth = 420;
    const width = Math.min(maxWidth, Math.max(80, asset.width));
    const node = createImage(world.x, world.y, width, (width * asset.height) / Math.max(1, asset.width), asset.id, {
      name: asset.name,
    });
    updateDoc((draft) => {
      const active = draft.pages.find((item) => item.id === draft.activePageId) ?? draft.pages[0];
      active.nodes[node.id] = node;
      active.rootIds.push(node.id);
      node.parentId = null;
    });
    setSelection([node.id]);
  };

  const removeAsset = (assetId: string) => {
    updateDoc((draft) => {
      delete draft.assets[assetId];
      for (const currentPage of draft.pages) {
        for (const node of Object.values(currentPage.nodes)) {
          if (node.image?.assetId === assetId) node.image.assetId = "";
        }
      }
    });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 items-center justify-between border-b border-border px-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Assets · {assets.length}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-5 w-5"
          onClick={() => void importImage()}
          disabled={busy}
          aria-label="Importar imagem"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-2 scrollbar-thin">
        {assets.length === 0 ? (
          <button
            type="button"
            onClick={() => void importImage()}
            className="flex w-full flex-col items-center gap-2 border border-dashed border-border px-3 py-8 text-center text-[11px] text-muted-foreground hover:border-primary/50 hover:text-foreground"
          >
            <ImagePlus className="h-5 w-5" />
            Importar uma imagem
            <span className="text-[9px]">PNG, JPG, WebP, GIF ou SVG</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {assets.map((asset) => (
              <div key={asset.id} className="group/asset relative border border-border bg-background">
                <button
                  type="button"
                  className="block aspect-[4/3] w-full overflow-hidden bg-[repeating-conic-gradient(hsl(var(--muted))_0%_25%,transparent_0%_50%)] bg-[length:12px_12px]"
                  onClick={() => insertAsset(asset.id)}
                  title="Inserir no canvas"
                >
                  <img src={asset.dataUrl} alt={asset.name} className="h-full w-full object-cover" />
                </button>
                <div className="border-t border-border px-1.5 py-1">
                  <p className="truncate text-[10px] text-foreground">{asset.name}</p>
                  <p className="text-[9px] text-muted-foreground">
                    {asset.width}×{asset.height} · {formatBytes(asset.size)}
                  </p>
                </div>
                <button
                  type="button"
                  className="absolute right-1 top-1 grid h-5 w-5 place-items-center bg-popover/90 text-muted-foreground opacity-0 hover:text-destructive group-hover/asset:opacity-100"
                  onClick={() => removeAsset(asset.id)}
                  aria-label="Remover asset"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      {page.rootIds.length === 0 ? (
        <p className="border-t border-border px-2 py-1.5 text-[9px] text-muted-foreground">
          Dica: clique em um asset para inseri-lo no canvas.
        </p>
      ) : null}
    </div>
  );
}
