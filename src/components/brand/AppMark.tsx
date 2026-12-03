import { cn } from "@/lib/utils";

/**
 * Marca do Eligma: um "E" construído com segmentos e nós de vetor.
 *
 * O traço herda `currentColor`; o nó ativo usa `--primary`, então a marca
 * acompanha tema e cor de destaque como no EliasNote.
 */
export function AppMark({
  className,
  headColor = "hsl(var(--primary))",
}: {
  className?: string;
  headColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("inline-block aspect-square shrink-0", className)}
      data-brand-mark
    >
      <path
        d="M9 5.5h15M9 5.5v21M9 16h11.5M9 26.5h15"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="square"
      />
      <circle cx="9" cy="5.5" r="2.35" fill="currentColor" />
      <circle cx="24" cy="5.5" r="2.35" fill={headColor} />
      <circle cx="9" cy="26.5" r="2.35" fill="currentColor" />
      <circle cx="24" cy="26.5" r="2.35" fill="currentColor" />
      <path d="M20.2 16H9" stroke={headColor} strokeWidth="3.2" strokeLinecap="square" />
    </svg>
  );
}
