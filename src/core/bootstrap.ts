import { useEligmaStore } from "@/core/store";
import { persistenceService } from "@/core/persistence/service";

let booted = false;

export async function bootstrapApplication(): Promise<void> {
  if (booted) return;
  booted = true;
  const { doc, settings } = await persistenceService.load();
  useEligmaStore.getState().hydrate(doc, settings);
  persistenceService.startAutosave();
  const hasContent = doc.pages.some((page) => page.rootIds.length > 0);
  if (!hasContent) useEligmaStore.getState().setTemplatesOpen(true);
}
