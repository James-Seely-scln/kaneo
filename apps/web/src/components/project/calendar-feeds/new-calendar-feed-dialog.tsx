import { Dialog } from "@blueprintjs/core";
import { NewCalendarFeedForm } from "@/components/project/calendar-feeds/new-calendar-feed-form";

type NewCalendarFeedDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  workspaceId: string;
};

export function NewCalendarFeedDialog({
  open,
  onOpenChange,
  projectId,
  workspaceId,
}: NewCalendarFeedDialogProps) {
  return (
    <Dialog
      isOpen={open}
      onClose={() => onOpenChange(false)}
      className="sm:max-w-md"
    >
      <NewCalendarFeedForm
        projectId={projectId}
        workspaceId={workspaceId}
        onClose={() => onOpenChange(false)}
      />
    </Dialog>
  );
}