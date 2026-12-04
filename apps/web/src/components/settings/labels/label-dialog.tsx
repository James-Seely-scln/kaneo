import { Dialog } from "@blueprintjs/core";
import { LabelForm } from "@/components/settings/labels/label-form";
import type { WorkspaceLabel } from "@/components/settings/labels/workspace-label";
import { useTranslation } from "react-i18next";

type LabelDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: WorkspaceLabel | null;
  workspaceId: string;
};

export function LabelDialog({
  open,
  onOpenChange,
  label,
  workspaceId,
}: LabelDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={t(
        label
          ? "settings:workspaceLabels.editLabel"
          : "settings:workspaceLabels.newLabel",
      )}
      className="sm:max-w-md"
    >
      <LabelForm
        label={label}
        workspaceId={workspaceId}
        onClose={() => onOpenChange(false)}
      />
    </Dialog>
  );
}