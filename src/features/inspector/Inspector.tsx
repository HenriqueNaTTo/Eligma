import { useMemo } from "react";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  Box,
  Component,
  Eye,
  EyeOff,
  Link2,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Unlink,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import { useActivePage, useEligmaStore } from "@/core/store";
import { DEFAULT_LAYOUT, dropShadow, lineStroke, solidPaint } from "@/core/domain/factories";
import { componentInstanceCount, registerComponent, unregisterComponent } from "@/core/domain/components";
import type { Paint, SceneNode, Stroke } from "@/core/domain/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ColorField,
  Divider,
  FieldGrid,
  InspectorSection,
  NumberField,
  Row,
  SelectField,
  TextField,
  ToggleButton,
} from "./fields";

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "camada";
}

export function Inspector() {
  const open = useEligmaStore((state) => state.inspectorOpen);
  const doc = useEligmaStore((state) => state.doc);
  const page = useActivePage();
  const selection = useEligmaStore((state) => state.selection);
  const updateNode = useEligmaStore((state) => state.updateNode);
  const updateNodes = useEligmaStore((state) => state.updateNodes);
  const updateDoc = useEligmaStore((state) => state.updateDoc);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const alignSelection = useEligmaStore((state) => state.alignSelection);
  const distributeSelection = useEligmaStore((state) => state.distributeSelection);
  const setTemplatesOpen = useEligmaStore((state) => state.setTemplatesOpen);
  const setExportOpen = useEligmaStore((state) => state.setExportOpen);
  const setEditingText = useEligmaStore((state) => state.setEditingText);

  const nodes = useMemo(
    () => selection.map((id) => page.nodes[id]).filter((node): node is SceneNode => Boolean(node)),
    [selection, page.nodes],
  );
  const single = nodes.length === 1 ? nodes[0] : null;
  const primary = nodes[0] ?? null;
  const frames = useMemo(
    () => page.rootIds.map((id) => page.nodes[id]).filter((node): node is SceneNode => Boolean(node) && node.type === "frame"),
    [page.rootIds, page.nodes],
  );

  if (!open) return null;

  const apply = (patch: Partial<SceneNode>) => {
    if (single) updateNode(single.id, patch);
    else if (nodes.length > 1) updateNodes(selection, patch);
  };

  const setFills = (fills: Paint[]) => {
    updateDoc((draft) => {
      for (const currentPage of draft.pages) {
        for (const id of selection) {
          const node = currentPage.nodes[id];
          if (node) node.fills = fills.map((paint) => ({ ...paint, stops: paint.stops.map((stop) => ({ ...stop })) }));
        }
      }
    });
  };

  const setStrokes = (strokes: Stroke[]) => {
    updateDoc((draft) => {
      for (const currentPage of draft.pages) {
        for (const id of selection) {
          const node = currentPage.nodes[id];
          if (node) node.strokes = strokes.map((stroke) => ({ ...stroke, dash: [...stroke.dash] }));
        }
      }
    });
  };

  const updateFill = (index: number, patch: Partial<Paint>) => {
    if (!primary) return;
    const next = primary.fills.map((paint, currentIndex) =>
      currentIndex === index ? { ...paint, ...patch } : paint,
    );
    setFills(next);
  };

  const updateStroke = (index: number, patch: Partial<Stroke>) => {
    if (!primary) return;
    const next = primary.strokes.map((stroke, currentIndex) =>
      currentIndex === index ? { ...stroke, ...patch } : stroke,
    );
    setStrokes(next);
  };

  const updateEffect = (index: number, patch: Record<string, unknown>) => {
    if (!primary) return;
    const effects = primary.effects.map((effect, currentIndex) =>
      currentIndex === index ? ({ ...effect, ...patch } as (typeof primary.effects)[number]) : effect,
    );
    apply({ effects });
  };

  const addInteraction = () => {
    if (!primary || frames.length === 0) return;
    const target = frames[0];
    apply({
      interactions: [
        ...primary.interactions,
        {
          id: `interaction_${Date.now().toString(36)}`,
          trigger: "click",
          action: "navigate",
          targetId: target.id,
          transition: "instant",
        },
      ],
    });
  };

  return (
    <aside className="flex w-[268px] shrink-0 flex-col border-l border-border bg-[hsl(var(--sidebar))]">
      <div className="flex h-9 items-center justify-between border-b border-border px-3">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {nodes.length === 0 ? "Página" : nodes.length > 1 ? `${nodes.length} selecionadas` : "Inspector"}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-6 w-6"
          onClick={() => setExportOpen(true)}
          aria-label="Exportar"
        >
          <Box className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto scrollbar-thin">
        {nodes.length === 0 ? (
          <PageInspector
            pageName={page.name}
            pageCount={doc.pages.length}
            background={page.background}
            mode={doc.mode}
            layers={Object.keys(page.nodes).length}
            onBackground={(value) => {
              updateDoc((draft) => {
                const currentPage = draft.pages.find((item) => item.id === draft.activePageId);
                if (currentPage) currentPage.background = value;
              });
            }}
            onOpenTemplates={() => setTemplatesOpen(true)}
          />
        ) : (
          <>
            <div className="border-b border-border px-3 py-2">
              <div className="flex items-center gap-1">
                {single ? (
                  <TextField
                    value={single.name}
                    onChange={(name) => updateNode(single.id, { name })}
                    className="h-6 text-[12px] font-medium"
                  />
                ) : (
                  <span className="text-[12px] font-medium text-foreground">
                    {nodes.map((node) => node.name).join(", ").slice(0, 40)}
                  </span>
                )}
                <button
                  type="button"
                  className="grid h-6 w-6 shrink-0 place-items-center text-muted-foreground hover:text-foreground"
                  onClick={() => apply({ visible: !primary?.visible })}
                  aria-label="Visibilidade"
                >
                  {primary?.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  className="grid h-6 w-6 shrink-0 place-items-center text-muted-foreground hover:text-foreground"
                  onClick={() => apply({ locked: !primary?.locked })}
                  aria-label="Bloqueio"
                >
                  {primary?.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[9px] text-muted-foreground">
                <span className="uppercase tracking-wide">{primary?.type ?? "—"}</span>
                <span>·</span>
                <span>{slug(primary?.name ?? "")}</span>
              </div>
            </div>

            {nodes.length > 1 ? (
              <InspectorSection title="Alinhar">
                <div className="grid grid-cols-6 gap-1">
                  <ToolIcon title="Alinhar à esquerda" onClick={() => alignSelection("left")} icon={<AlignStartVertical />} />
                  <ToolIcon title="Centralizar horizontal" onClick={() => alignSelection("center")} icon={<AlignCenterVertical />} />
                  <ToolIcon title="Alinhar à direita" onClick={() => alignSelection("right")} icon={<AlignEndVertical />} />
                  <ToolIcon title="Alinhar ao topo" onClick={() => alignSelection("top")} icon={<AlignStartHorizontal />} />
                  <ToolIcon title="Centralizar vertical" onClick={() => alignSelection("middle")} icon={<AlignCenterHorizontal />} />
                  <ToolIcon title="Alinhar ao fundo" onClick={() => alignSelection("bottom")} icon={<AlignEndHorizontal />} />
                </div>
                {nodes.length > 2 ? (
                  <div className="mt-1 grid grid-cols-2 gap-1">
                    <ToolIcon title="Distribuir horizontal" onClick={() => distributeSelection("horizontal")} icon={<AlignHorizontalDistributeCenter />} wide />
                    <ToolIcon title="Distribuir vertical" onClick={() => distributeSelection("vertical")} icon={<AlignVerticalDistributeCenter />} wide />
                  </div>
                ) : null}
              </InspectorSection>
            ) : null}

            <InspectorSection title="Posição e tamanho">
              <FieldGrid>
                <NumberField ariaLabel="X" value={Math.round(primary?.x ?? 0)} onChange={(value) => apply({ x: value })} suffix="X" />
                <NumberField ariaLabel="Y" value={Math.round(primary?.y ?? 0)} onChange={(value) => apply({ y: value })} suffix="Y" />
                <NumberField ariaLabel="Largura" value={Math.round(primary?.width ?? 0)} onChange={(value) => apply({ width: Math.max(1, value) })} suffix="W" min={1} />
                <NumberField ariaLabel="Altura" value={Math.round(primary?.height ?? 0)} onChange={(value) => apply({ height: Math.max(1, value) })} suffix="H" min={1} />
              </FieldGrid>
              <FieldGrid>
                <NumberField
                  ariaLabel="Rotação"
                  value={Math.round(primary?.rotation ?? 0)}
                  onChange={(value) => apply({ rotation: value })}
                  suffix="°"
                  min={-180}
                  max={180}
                />
                <NumberField
                  ariaLabel="Opacidade"
                  value={Math.round((primary?.opacity ?? 1) * 100)}
                  onChange={(value) => apply({ opacity: Math.min(1, Math.max(0, value / 100)) })}
                  suffix="%"
                  min={0}
                  max={100}
                />
              </FieldGrid>
              <FieldGrid>
                <NumberField
                  ariaLabel="Raio superior esquerdo"
                  value={Math.round(primary?.radius[0] ?? 0)}
                  onChange={(value) => apply({ radius: [value, primary?.radius[1] ?? 0, primary?.radius[2] ?? 0, primary?.radius[3] ?? 0] })}
                  min={0}
                  suffix="↖"
                />
                <NumberField
                  ariaLabel="Raio superior direito"
                  value={Math.round(primary?.radius[1] ?? 0)}
                  onChange={(value) => apply({ radius: [primary?.radius[0] ?? 0, value, primary?.radius[2] ?? 0, primary?.radius[3] ?? 0] })}
                  min={0}
                  suffix="↗"
                />
                <NumberField
                  ariaLabel="Raio inferior direito"
                  value={Math.round(primary?.radius[2] ?? 0)}
                  onChange={(value) => apply({ radius: [primary?.radius[0] ?? 0, primary?.radius[1] ?? 0, value, primary?.radius[3] ?? 0] })}
                  min={0}
                  suffix="↘"
                />
                <NumberField
                  ariaLabel="Raio inferior esquerdo"
                  value={Math.round(primary?.radius[3] ?? 0)}
                  onChange={(value) => apply({ radius: [primary?.radius[0] ?? 0, primary?.radius[1] ?? 0, primary?.radius[2] ?? 0, value] })}
                  min={0}
                  suffix="↙"
                />
              </FieldGrid>
              {single ? (
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 flex-1 justify-start gap-1 text-[10px]"
                    onClick={() => setEditingText(single.type === "text" ? single.id : null)}
                    disabled={single.type !== "text"}
                  >
                    <Sparkles className="h-3 w-3" /> Editar texto
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 flex-1 justify-start gap-1 text-[10px]"
                    onClick={() => setExportOpen(true)}
                  >
                    <Box className="h-3 w-3" /> Exportar
                  </Button>
                </div>
              ) : null}
            </InspectorSection>

            <InspectorSection title="Constraints" defaultOpen={false}>
              <Row label="Horizontal">
                <SelectField
                  value={primary?.constraints.horizontal ?? "left"}
                  options={[
                    { value: "left", label: "Esquerda" },
                    { value: "right", label: "Direita" },
                    { value: "center", label: "Centro" },
                    { value: "scale", label: "Escalar" },
                    { value: "left-right", label: "Esticar" },
                  ]}
                  onChange={(value) =>
                    apply({
                      constraints: {
                        horizontal: value,
                        vertical: primary?.constraints.vertical ?? "top",
                      },
                    })
                  }
                />
              </Row>
              <Row label="Vertical">
                <SelectField
                  value={primary?.constraints.vertical ?? "top"}
                  options={[
                    { value: "top", label: "Topo" },
                    { value: "bottom", label: "Base" },
                    { value: "center", label: "Centro" },
                    { value: "scale", label: "Escalar" },
                    { value: "top-bottom", label: "Esticar" },
                  ]}
                  onChange={(value) =>
                    apply({
                      constraints: {
                        horizontal: primary?.constraints.horizontal ?? "left",
                        vertical: value,
                      },
                    })
                  }
                />
              </Row>
              <p className="text-[9px] leading-snug text-muted-foreground">
                Aplicado quando o pai é redimensionado sem auto-layout.
              </p>
            </InspectorSection>

            {(primary?.type === "frame" || primary?.type === "group") ? (
              <InspectorSection title="Auto-layout">
                <div className="mb-1.5 grid grid-cols-3 gap-1">
                  <ToggleButton
                    active={(primary.layout?.mode ?? "none") === "none"}
                    onClick={() => apply({ layout: { ...DEFAULT_LAYOUT, ...primary.layout, mode: "none" } })}
                  >
                    Livre
                  </ToggleButton>
                  <ToggleButton
                    active={primary.layout?.mode === "horizontal"}
                    onClick={() => apply({ layout: { ...DEFAULT_LAYOUT, ...primary.layout, mode: "horizontal" } })}
                  >
                    Horizontal
                  </ToggleButton>
                  <ToggleButton
                    active={primary.layout?.mode === "vertical"}
                    onClick={() => apply({ layout: { ...DEFAULT_LAYOUT, ...primary.layout, mode: "vertical" } })}
                  >
                    Vertical
                  </ToggleButton>
                </div>
                {primary.layout && primary.layout.mode !== "none" ? (
                  <>
                    <FieldGrid>
                      <NumberField
                        ariaLabel="Gap"
                        value={primary.layout.gap}
                        onChange={(value) => apply({ layout: { ...primary.layout!, gap: value } })}
                        min={0}
                        suffix="↔"
                      />
                      <SelectField
                        value={primary.layout.primary}
                        options={[
                          { value: "start", label: "Início" },
                          { value: "center", label: "Centro" },
                          { value: "end", label: "Fim" },
                          { value: "space-between", label: "Espaçar" },
                        ]}
                        onChange={(value) => apply({ layout: { ...primary.layout!, primary: value } })}
                      />
                    </FieldGrid>
                    <FieldGrid>
                      <SelectField
                        value={primary.layout.counter}
                        options={[
                          { value: "start", label: "Topo/esq." },
                          { value: "center", label: "Centro" },
                          { value: "end", label: "Base/dir." },
                          { value: "stretch", label: "Esticar" },
                        ]}
                        onChange={(value) => apply({ layout: { ...primary.layout!, counter: value } })}
                      />
                      <SelectField
                        value={primary.layout.wrap ? "yes" : "no"}
                        options={[
                          { value: "no", label: "Sem quebra" },
                          { value: "yes", label: "Quebrar linha" },
                        ]}
                        onChange={(value) => apply({ layout: { ...primary.layout!, wrap: value === "yes" } })}
                      />
                    </FieldGrid>
                    <FieldGrid columns={4}>
                      {[0, 1, 2, 3].map((index) => (
                        <NumberField
                          key={index}
                          ariaLabel={`Padding ${index}`}
                          value={primary.layout!.padding[index]}
                          onChange={(value) => {
                            const padding = [...primary.layout!.padding] as [number, number, number, number];
                            padding[index] = value;
                            apply({ layout: { ...primary.layout!, padding } });
                          }}
                          min={0}
                        />
                      ))}
                    </FieldGrid>
                    <div className="grid grid-cols-2 gap-1">
                      <SelectField
                        value={primary.layout.width}
                        options={[
                          { value: "fixed", label: "Largura fixa" },
                          { value: "hug", label: "Ajustar conteúdo" },
                          { value: "fill", label: "Preencher pai" },
                        ]}
                        onChange={(value) => apply({ layout: { ...primary.layout!, width: value } })}
                      />
                      <SelectField
                        value={primary.layout.height}
                        options={[
                          { value: "fixed", label: "Altura fixa" },
                          { value: "hug", label: "Ajustar conteúdo" },
                          { value: "fill", label: "Preencher pai" },
                        ]}
                        onChange={(value) => apply({ layout: { ...primary.layout!, height: value } })}
                      />
                    </div>
                    <p className="mt-1 text-[9px] text-muted-foreground">
                      O auto-layout posiciona os filhos automaticamente. Filhos rotacionados não são suportados.
                    </p>
                  </>
                ) : null}
              </InspectorSection>
            ) : null}

            <InspectorSection title="Preenchimento">
              <div className="space-y-1.5">
                {(primary?.fills ?? []).map((paint, index) => (
                  <div key={paint.id} className="border border-border bg-background p-1.5">
                    <div className="mb-1 flex items-center gap-1">
                      <button
                        type="button"
                        className="grid h-5 w-5 place-items-center text-muted-foreground hover:text-foreground"
                        onClick={() => updateFill(index, { visible: !paint.visible })}
                        aria-label="Visibilidade do preenchimento"
                      >
                        {paint.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <SelectField
                        value={paint.type}
                        options={[
                          { value: "solid", label: "Sólido" },
                          { value: "linear", label: "Gradiente" },
                          { value: "radial", label: "Radial" },
                        ]}
                        onChange={(value) =>
                          updateFill(index, {
                            type: value,
                            stops:
                              paint.stops.length > 0
                                ? paint.stops
                                : [
                                    { offset: 0, color: paint.color },
                                    { offset: 1, color: "#7c3aed" },
                                  ],
                          })
                        }
                      />
                      <button
                        type="button"
                        className="grid h-5 w-5 shrink-0 place-items-center text-muted-foreground hover:text-destructive"
                        onClick={() => setFills(primary.fills.filter((_, currentIndex) => currentIndex !== index))}
                        aria-label="Remover preenchimento"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <ColorField value={paint.color} onChange={(value) => updateFill(index, { color: value })} />
                    <div className="mt-1 flex items-center gap-1">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(paint.opacity * 100)}
                        onChange={(event) => updateFill(index, { opacity: Number(event.target.value) / 100 })}
                        className="h-1 flex-1 accent-[hsl(var(--primary))]"
                        aria-label="Opacidade do preenchimento"
                      />
                      <span className="w-7 text-right text-[9px] tabular-nums text-muted-foreground">
                        {Math.round(paint.opacity * 100)}%
                      </span>
                    </div>
                    {paint.type !== "solid" ? (
                      <div className="mt-1 space-y-1">
                        {paint.stops.map((stop, stopIndex) => (
                          <div key={`${paint.id}-${stopIndex}`} className="flex items-center gap-1">
                            <input
                              type="color"
                              value={/^#([0-9a-f]{6})$/i.test(stop.color) ? stop.color : "#ffffff"}
                              onChange={(event) => {
                                const stops = paint.stops.map((item, currentIndex) =>
                                  currentIndex === stopIndex ? { ...item, color: event.target.value } : item,
                                );
                                updateFill(index, { stops });
                              }}
                              className="h-5 w-6 border border-border bg-background p-0"
                              aria-label="Cor do gradiente"
                            />
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={Math.round(stop.offset * 100)}
                              onChange={(event) => {
                                const stops = paint.stops.map((item, currentIndex) =>
                                  currentIndex === stopIndex ? { ...item, offset: Number(event.target.value) / 100 } : item,
                                );
                                updateFill(index, { stops });
                              }}
                              className="h-1 flex-1 accent-[hsl(var(--primary))]"
                              aria-label="Posição do gradiente"
                            />
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 w-full gap-1 text-[10px]"
                  onClick={() => setFills([...(primary?.fills ?? []), solidPaint("#3b82f6")])}
                >
                  <Plus className="h-3 w-3" /> Preenchimento
                </Button>
              </div>
            </InspectorSection>

            <InspectorSection title="Borda">
              <div className="space-y-1.5">
                {(primary?.strokes ?? []).map((stroke, index) => (
                  <div key={stroke.id} className="border border-border bg-background p-1.5">
                    <div className="mb-1 flex items-center gap-1">
                      <button
                        type="button"
                        className="grid h-5 w-5 place-items-center text-muted-foreground hover:text-foreground"
                        onClick={() => updateStroke(index, { visible: !stroke.visible })}
                        aria-label="Visibilidade da borda"
                      >
                        {stroke.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <NumberField
                        value={stroke.width}
                        onChange={(value) => updateStroke(index, { width: Math.max(0, value) })}
                        min={0}
                        suffix="px"
                        className="h-6"
                      />
                      <SelectField
                        value={stroke.align}
                        options={[
                          { value: "inside", label: "Dentro" },
                          { value: "center", label: "Centro" },
                          { value: "outside", label: "Fora" },
                        ]}
                        onChange={(value) => updateStroke(index, { align: value })}
                      />
                      <button
                        type="button"
                        className="grid h-5 w-5 place-items-center text-muted-foreground hover:text-destructive"
                        onClick={() => setStrokes(primary.strokes.filter((_, currentIndex) => currentIndex !== index))}
                        aria-label="Remover borda"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <ColorField value={stroke.color} onChange={(value) => updateStroke(index, { color: value })} />
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 w-full gap-1 text-[10px]"
                  onClick={() => setStrokes([...(primary?.strokes ?? []), lineStroke("#94a3b8", 1)])}
                >
                  <Plus className="h-3 w-3" /> Borda
                </Button>
              </div>
            </InspectorSection>

            <InspectorSection title="Efeitos">
              <div className="space-y-1.5">
                {(primary?.effects ?? []).map((effect, index) => (
                  <div key={effect.id} className="border border-border bg-background p-1.5">
                    <div className="mb-1 flex items-center gap-1">
                      <span className="flex-1 text-[10px] font-medium">
                        {effect.kind === "shadow" ? (effect.type === "inner" ? "Sombra interna" : "Sombra") : "Blur"}
                      </span>
                      <button
                        type="button"
                        className="grid h-4 w-4 place-items-center text-muted-foreground hover:text-foreground"
                        onClick={() => updateEffect(index, { visible: !effect.visible })}
                        aria-label="Visibilidade do efeito"
                      >
                        {effect.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        className="grid h-4 w-4 place-items-center text-muted-foreground hover:text-destructive"
                        onClick={() => apply({ effects: primary.effects.filter((_, currentIndex) => currentIndex !== index) })}
                        aria-label="Remover efeito"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    {effect.kind === "shadow" ? (
                      <>
                        <FieldGrid columns={4}>
                          <NumberField value={effect.x} onChange={(value) => updateEffect(index, { x: value })} ariaLabel="X da sombra" />
                          <NumberField value={effect.y} onChange={(value) => updateEffect(index, { y: value })} ariaLabel="Y da sombra" />
                          <NumberField value={effect.blur} onChange={(value) => updateEffect(index, { blur: value })} min={0} ariaLabel="Blur da sombra" />
                          <NumberField value={effect.spread} onChange={(value) => updateEffect(index, { spread: value })} ariaLabel="Spread" />
                        </FieldGrid>
                        <ColorField value={effect.color} onChange={(value) => updateEffect(index, { color: value })} withAlpha />
                      </>
                    ) : (
                      <NumberField value={effect.radius} onChange={(value) => updateEffect(index, { radius: value })} min={0} suffix="px" />
                    )}
                  </div>
                ))}
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 flex-1 gap-1 text-[10px]"
                    onClick={() => apply({ effects: [...(primary?.effects ?? []), dropShadow()] })}
                  >
                    <Plus className="h-3 w-3" /> Sombra
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 flex-1 gap-1 text-[10px]"
                    onClick={() => apply({ effects: [...(primary?.effects ?? []), { id: `effect_${Date.now().toString(36)}`, kind: "blur", radius: 8, visible: true }] })}
                  >
                    <Plus className="h-3 w-3" /> Blur
                  </Button>
                </div>
              </div>
            </InspectorSection>

            {primary?.text ? (
              <InspectorSection title="Texto">
                <textarea
                  value={primary.text.content}
                  onChange={(event) => updateNode(primary.id, { text: { ...primary.text!, content: event.target.value } })}
                  rows={3}
                  className="mb-1.5 w-full resize-none border border-input bg-background px-1.5 py-1 text-[11px] text-foreground outline-none focus:border-primary"
                />
                <Row label="Fonte">
                  <SelectField
                    value={primary.text.fontFamily}
                    options={[
                      { value: "Inter", label: "Inter" },
                      { value: "JetBrains Mono", label: "JetBrains Mono" },
                      { value: "Georgia", label: "Georgia" },
                    ]}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, fontFamily: value } })}
                  />
                </Row>
                <FieldGrid>
                  <NumberField
                    value={primary.text.fontSize}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, fontSize: Math.max(1, value) } })}
                    min={1}
                    suffix="px"
                    ariaLabel="Tamanho da fonte"
                  />
                  <NumberField
                    value={primary.text.fontWeight}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, fontWeight: Math.max(100, value) } })}
                    step={100}
                    ariaLabel="Peso da fonte"
                  />
                  <NumberField
                    value={primary.text.lineHeight}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, lineHeight: Math.max(0.5, value) } })}
                    step={0.1}
                    ariaLabel="Altura da linha"
                  />
                  <NumberField
                    value={primary.text.letterSpacing}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, letterSpacing: value } })}
                    step={0.1}
                    ariaLabel="Espaçamento entre letras"
                  />
                </FieldGrid>
                <FieldGrid>
                  <SelectField
                    value={primary.text.align}
                    options={[
                      { value: "left", label: "Esquerda" },
                      { value: "center", label: "Centro" },
                      { value: "right", label: "Direita" },
                    ]}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, align: value } })}
                  />
                  <SelectField
                    value={primary.text.verticalAlign}
                    options={[
                      { value: "top", label: "Topo" },
                      { value: "middle", label: "Meio" },
                      { value: "bottom", label: "Base" },
                    ]}
                    onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, verticalAlign: value } })}
                  />
                </FieldGrid>
                <ColorField value={primary.text.color} onChange={(value) => updateNode(primary.id, { text: { ...primary.text!, color: value } })} />
                <label className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={primary.text.autoHeight}
                    onChange={(event) => updateNode(primary.id, { text: { ...primary.text!, autoHeight: event.target.checked } })}
                    className="accent-[hsl(var(--primary))]"
                  />
                  Altura automática
                </label>
              </InspectorSection>
            ) : null}

            {primary?.type === "image" && primary.image ? (
              <InspectorSection title="Imagem">
                <Row label="Asset">
                  <SelectField
                    value={primary.image.assetId}
                    options={[
                      { value: "", label: "Nenhum" },
                      ...Object.values(doc.assets).map((asset) => ({ value: asset.id, label: asset.name })),
                    ]}
                    onChange={(value) => updateNode(primary.id, { image: { ...primary.image!, assetId: value } })}
                  />
                </Row>
                <Row label="Ajuste">
                  <SelectField
                    value={primary.image.fit}
                    options={[
                      { value: "cover", label: "Cobrir" },
                      { value: "contain", label: "Conter" },
                      { value: "fill", label: "Esticar" },
                    ]}
                    onChange={(value) => updateNode(primary.id, { image: { ...primary.image!, fit: value } })}
                  />
                </Row>
                <NumberField
                  value={primary.image.cornerRadius}
                  onChange={(value) => updateNode(primary.id, { image: { ...primary.image!, cornerRadius: Math.max(0, value) } })}
                  min={0}
                  suffix="raio"
                  ariaLabel="Raio da imagem"
                />
              </InspectorSection>
            ) : null}

            <InspectorSection title="Componente" defaultOpen={false}>
              {primary?.type === "frame" ? (
                primary.isComponent ? (
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground">
                      Componente principal · {componentInstanceCount(doc, primary.componentId ?? "")} instância(s)
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 w-full text-[10px]"
                      onClick={() => {
                        updateDoc((draft) => {
                          if (primary.componentId) unregisterComponent(draft, primary.componentId);
                        });
                      }}
                    >
                      Deixar de ser componente
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 w-full justify-start gap-1 text-[10px]"
                    onClick={() => {
                      updateDoc((draft) => {
                        registerComponent(draft, primary.id);
                      });
                      toast.success("Componente criado");
                    }}
                  >
                    <Component className="h-3 w-3" /> Criar componente
                  </Button>
                )
              ) : primary?.type === "instance" ? (
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground">
                    Instância de {doc.components[primary.componentId ?? ""]?.name ?? "componente"}
                  </p>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 flex-1 gap-1 text-[10px]"
                      onClick={() => apply({ overrides: {} })}
                    >
                      <RotateCcw className="h-3 w-3" /> Resetar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 flex-1 gap-1 text-[10px]"
                      onClick={() => {
                        const entry = doc.components[primary.componentId ?? ""];
                        if (!entry) return;
                        useEligmaStore.getState().setActivePage(entry.pageId);
                        setSelection([entry.nodeId]);
                      }}
                    >
                      <Link2 className="h-3 w-3" /> Origem
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-[10px] text-muted-foreground">
                  Selecione um frame para criar um componente ou uma instância.
                </p>
              )}
            </InspectorSection>

            <InspectorSection title="Protótipo" defaultOpen={false}>
              <label className="mb-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={Boolean(primary?.flowStart)}
                  onChange={(event) => apply({ flowStart: event.target.checked })}
                  className="accent-[hsl(var(--primary))]"
                />
                Iniciar fluxo neste frame
              </label>
              <div className="space-y-1">
                {(primary?.interactions ?? []).map((interaction, index) => (
                  <div key={interaction.id} className="border border-border bg-background p-1.5">
                    <div className="mb-1 flex items-center gap-1">
                      <span className="flex-1 text-[9px] uppercase tracking-wide text-muted-foreground">
                        Interação {index + 1}
                      </span>
                      <button
                        type="button"
                        className="grid h-4 w-4 place-items-center text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          apply({ interactions: primary.interactions.filter((item) => item.id !== interaction.id) })
                        }
                        aria-label="Remover interação"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <SelectField
                      value={interaction.targetId}
                      options={frames.map((frame) => ({ value: frame.id, label: frame.name }))}
                      onChange={(value) =>
                        apply({
                          interactions: primary.interactions.map((item) =>
                            item.id === interaction.id ? { ...item, targetId: value } : item,
                          ),
                        })
                      }
                    />
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      <SelectField
                        value={interaction.trigger}
                        options={[
                          { value: "click", label: "Clique" },
                          { value: "hover", label: "Hover" },
                        ]}
                        onChange={(value) =>
                          apply({
                            interactions: primary.interactions.map((item) =>
                              item.id === interaction.id ? { ...item, trigger: value } : item,
                            ),
                          })
                        }
                      />
                      <SelectField
                        value={interaction.transition}
                        options={[
                          { value: "instant", label: "Instantâneo" },
                          { value: "fade", label: "Fade" },
                          { value: "slide", label: "Slide" },
                        ]}
                        onChange={(value) =>
                          apply({
                            interactions: primary.interactions.map((item) =>
                              item.id === interaction.id ? { ...item, transition: value } : item,
                            ),
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 w-full gap-1 text-[10px]"
                  onClick={addInteraction}
                  disabled={frames.length === 0}
                >
                  <Plus className="h-3 w-3" /> Navegação
                </Button>
              </div>
            </InspectorSection>

            <InspectorSection title="Informações" defaultOpen={false}>
              <div className="space-y-1 text-[10px] text-muted-foreground">
                <p>ID: {primary?.id}</p>
                <p>Pai: {primary?.parentId ? page.nodes[primary.parentId]?.name : "raiz"}</p>
                <p>Filhos: {primary?.children.length ?? 0}</p>
                <p>
                  Constraints: {primary?.constraints.horizontal} / {primary?.constraints.vertical}
                </p>
                <p className="flex items-center gap-1">
                  <Unlink className="h-3 w-3" /> Atualizado {new Date(doc.updatedAt).toLocaleString("pt-BR")}
                </p>
              </div>
            </InspectorSection>
          </>
        )}
      </div>
    </aside>
  );
}

function ToolIcon({
  title,
  onClick,
  icon,
  wide,
}: {
  title: string;
  onClick: () => void;
  icon: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "grid h-7 place-items-center border border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
        wide ? "w-full" : "w-full [&_svg]:h-3.5 [&_svg]:w-3.5",
      )}
    >
      {icon}
    </button>
  );
}

function PageInspector({
  pageName,
  pageCount,
  background,
  mode,
  layers,
  onBackground,
  onOpenTemplates,
}: {
  pageName: string;
  pageCount: number;
  background: string;
  mode: string;
  layers: number;
  onBackground: (value: string) => void;
  onOpenTemplates: () => void;
}) {
  return (
    <>
      <div className="border-b border-border px-3 py-2">
        <p className="text-[12px] font-medium">{pageName}</p>
        <p className="text-[9px] text-muted-foreground">
          Página · {layers} camadas · modo {mode}
        </p>
      </div>
      <InspectorSection title="Página">
        <Row label="Fundo">
          <ColorField value={background} onChange={onBackground} />
        </Row>
        <p className="text-[9px] text-muted-foreground">
          O fundo da página é visível no canvas e nos exports com fundo.
        </p>
      </InspectorSection>
      <InspectorSection title="Começar">
        <Button variant="outline" size="sm" className="h-7 w-full justify-start gap-1.5 text-[11px]" onClick={onOpenTemplates}>
          <Sparkles className="h-3.5 w-3.5" /> Usar um template
        </Button>
        <Divider />
        <div className="space-y-1 text-[10px] text-muted-foreground">
          <p>1. Escolha um template de jogo ou site.</p>
          <p>2. Ajuste frames, textos e cores.</p>
          <p>3. Exporte PNG, SVG ou HTML.</p>
          <p className="pt-1 text-[9px]">{pageCount} página(s) no projeto.</p>
        </div>
      </InspectorSection>
      <InspectorSection title="Dicas" defaultOpen={false}>
        <ul className="space-y-1 text-[10px] text-muted-foreground">
          <li>Space + arrastar move o canvas.</li>
          <li>Ctrl+scroll dá zoom.</li>
          <li>Shift+1 ajusta todos os frames.</li>
          <li>Alt+clique seleciona o nó mais profundo.</li>
        </ul>
      </InspectorSection>
    </>
  );
}

export function InspectorEmptyState() {
  return (
    <div className="flex h-full items-center justify-center p-6 text-center text-[11px] text-muted-foreground">
      <div className="space-y-2">
        <Minus className="mx-auto h-4 w-4" />
        <p>Selecione uma camada para editar.</p>
      </div>
    </div>
  );
}
