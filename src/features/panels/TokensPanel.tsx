import { useState } from "react";
import { Palette, Plus, Trash2, Type } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore } from "@/core/store";
import { solidPaint } from "@/core/domain/factories";
import type { ColorToken, EffectToken, TextStyleToken } from "@/core/domain/types";
import { Button } from "@/components/ui/button";

export function TokensPanel() {
  const doc = useEligmaStore((state) => state.doc);
  const selection = useEligmaStore((state) => state.selection);
  const updateDoc = useEligmaStore((state) => state.updateDoc);
  const [newColor, setNewColor] = useState("#3b82f6");

  const applyColor = (token: ColorToken) => {
    if (selection.length === 0) {
      toast.error("Selecione uma camada para aplicar o token");
      return;
    }
    updateDoc((draft) => {
      for (const page of draft.pages) {
        for (const id of selection) {
          const node = page.nodes[id];
          if (!node) continue;
          if (node.text) node.text.color = token.color;
          else {
            node.fills = [solidPaint(token.color)];
          }
        }
      }
    });
  };

  const addColor = () => {
    const token: ColorToken = { id: `color_${Date.now().toString(36)}`, name: `Cor ${doc.styles.colors.length + 1}`, color: newColor };
    updateDoc((draft) => {
      draft.styles.colors.push(token);
    });
  };

  const removeColor = (id: string) => {
    updateDoc((draft) => {
      draft.styles.colors = draft.styles.colors.filter((token) => token.id !== id);
    });
  };

  const applyTextStyle = (token: TextStyleToken) => {
    if (selection.length === 0) {
      toast.error("Selecione um texto");
      return;
    }
    updateDoc((draft) => {
      for (const page of draft.pages) {
        for (const id of selection) {
          const node = page.nodes[id];
          if (!node?.text) continue;
          node.text.fontFamily = token.fontFamily;
          node.text.fontSize = token.fontSize;
          node.text.fontWeight = token.fontWeight;
          node.text.lineHeight = token.lineHeight;
          node.text.letterSpacing = token.letterSpacing;
        }
      }
    });
  };

  const saveTextStyle = () => {
    const first = (() => {
      for (const page of doc.pages) {
        for (const id of selection) {
          const node = page.nodes[id];
          if (node?.text) return node;
        }
      }
      return null;
    })();
    if (!first?.text) {
      toast.error("Selecione um texto para salvar o estilo");
      return;
    }
    const token: TextStyleToken = {
      id: `textstyle_${Date.now().toString(36)}`,
      name: `Estilo ${doc.styles.textStyles.length + 1}`,
      fontFamily: first.text.fontFamily,
      fontSize: first.text.fontSize,
      fontWeight: first.text.fontWeight,
      lineHeight: first.text.lineHeight,
      letterSpacing: first.text.letterSpacing,
    };
    updateDoc((draft) => {
      draft.styles.textStyles.push(token);
    });
    toast.success("Estilo salvo");
  };

  const applyEffect = (token: EffectToken) => {
    if (selection.length === 0) return;
    updateDoc((draft) => {
      for (const page of draft.pages) {
        for (const id of selection) {
          const node = page.nodes[id];
          if (node) node.effects = token.effects.map((effect) => ({ ...effect }));
        }
      }
    });
  };

  const saveEffect = () => {
    const first = (() => {
      for (const page of doc.pages) {
        for (const id of selection) {
          const node = page.nodes[id];
          if (node) return node;
        }
      }
      return null;
    })();
    if (!first) {
      toast.error("Selecione uma camada");
      return;
    }
    updateDoc((draft) => {
      draft.styles.effectStyles.push({
        id: `effectstyle_${Date.now().toString(36)}`,
        name: `Efeito ${draft.styles.effectStyles.length + 1}`,
        effects: first.effects.map((effect) => ({ ...effect })),
      });
    });
    toast.success("Efeito salvo");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 items-center justify-between border-b border-border px-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Tokens
        </span>
        <span className="text-[9px] text-muted-foreground">
          {doc.styles.colors.length} cores · {doc.styles.textStyles.length} estilos
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto scrollbar-thin">
        <div className="border-b border-border px-2 py-2">
          <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Palette className="h-3 w-3" /> Cores
          </div>
          <div className="grid grid-cols-2 gap-1">
            {doc.styles.colors.map((token) => (
              <div key={token.id} className="group/token flex items-center gap-1">
                <button
                  type="button"
                  className="flex h-7 min-w-0 flex-1 items-center gap-1.5 border border-border bg-background px-1 text-left hover:border-primary/50"
                  onClick={() => applyColor(token)}
                  title={`Aplicar ${token.color}`}
                >
                  <span className="h-3.5 w-3.5 shrink-0 border border-black/20" style={{ backgroundColor: token.color }} />
                  <span className="min-w-0 flex-1 truncate text-[10px]">{token.name}</span>
                </button>
                <button
                  type="button"
                  className="grid h-5 w-4 place-items-center text-muted-foreground opacity-0 hover:text-destructive group-hover/token:opacity-100"
                  onClick={() => removeColor(token.id)}
                  aria-label={`Remover ${token.name}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex items-center gap-1">
            <input
              type="color"
              value={newColor}
              onChange={(event) => setNewColor(event.target.value)}
              className="h-7 w-8 border border-border bg-background p-0.5"
              aria-label="Nova cor"
            />
            <Button variant="outline" size="sm" className="h-7 flex-1 gap-1 text-[10px]" onClick={addColor}>
              <Plus className="h-3 w-3" /> Adicionar cor
            </Button>
          </div>
        </div>

        <div className="border-b border-border px-2 py-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Type className="h-3 w-3" /> Texto
            </span>
            <button type="button" className="text-[9px] text-primary hover:underline" onClick={saveTextStyle}>
              salvar do texto
            </button>
          </div>
          {doc.styles.textStyles.map((token) => (
            <button
              key={token.id}
              type="button"
              className="mb-1 flex w-full items-center justify-between border border-border bg-background px-1.5 py-1 text-left hover:border-primary/50"
              onClick={() => applyTextStyle(token)}
            >
              <span className="text-[10px]">{token.name}</span>
              <span className="text-[9px] text-muted-foreground">
                {token.fontSize}px · {token.fontWeight}
              </span>
            </button>
          ))}
        </div>

        <div className="px-2 py-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Efeitos
            </span>
            <button type="button" className="text-[9px] text-primary hover:underline" onClick={saveEffect}>
              salvar da seleção
            </button>
          </div>
          {doc.styles.effectStyles.map((token) => (
            <button
              key={token.id}
              type="button"
              className="mb-1 flex w-full items-center justify-between border border-border bg-background px-1.5 py-1 text-left hover:border-primary/50"
              onClick={() => applyEffect(token)}
            >
              <span className="text-[10px]">{token.name}</span>
              <span className="text-[9px] text-muted-foreground">{token.effects.length} efeito(s)</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
