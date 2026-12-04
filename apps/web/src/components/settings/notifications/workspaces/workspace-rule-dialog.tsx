import { Dialog } from "@blueprintjs/core";
import { useTranslation } from "react-i18next";
import type { ChannelAvailabilityMap } from "../notification-channels";
import { WorkspaceRuleForm } from "./workspace-rule-form";
import type { WorkspaceRule } from "./workspace-rule-state";

type WorkspaceRuleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace: { id: string; name: string };
  rule: WorkspaceRule | undefined;
  availability: ChannelAvailabilityMap;
};

export function WorkspaceRuleDialog({
  open,
  onOpenChange,
  workspace,
  rule,
  availability,
}: WorkspaceRuleDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={t("settings:notificationsPage.ruleDialogTitle", {
        workspaceName: workspace.name,
      })}
      className="sm:max-w-md"
    >
      <WorkspaceRuleForm
        availability={availability}
        onClose={() => onOpenChange(false)}
        rule={rule}
        workspace={workspace}
      />
    </Dialog>
  );
}