import { TemplatesDialog } from "@/features/dialogs/TemplatesDialog";
import { SearchDialog } from "@/features/dialogs/SearchDialog";
import { ShortcutsDialog } from "@/features/dialogs/ShortcutsDialog";
import { SettingsDialog } from "@/features/dialogs/SettingsDialog";
import { BackupsDialog } from "@/features/dialogs/BackupsDialog";
import { ExportDialog } from "@/features/export/ExportDialog";

export function Dialogs() {
  return (
    <>
      <TemplatesDialog />
      <ExportDialog />
      <SearchDialog />
      <ShortcutsDialog />
      <SettingsDialog />
      <BackupsDialog />
    </>
  );
}
