import type { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import {
  Button,
  Menu,
  MenuDivider,
  MenuItem,
  PopoverNext,
} from "@blueprintjs/core";
import {
  CopyIcon,
  Ellipsis,
  FileTextIcon,
  GitBranchIcon,
  HashIcon,
  LinkIcon,
  Trash2Icon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { ShortcutKeys } from "@/components/shortcuts/shortcut-keys";
import { useWorkspacePermission } from "@/hooks/use-workspace-permission";
import type { useTaskCopyActions } from "./use-task-copy-actions";

type TaskMoreMenuProps = {
  actions: ReturnType<typeof useTaskCopyActions>;
  deleteHandle: AlertDialogPrimitive.Handle<unknown>;
};

export function TaskMoreMenu({ actions, deleteHandle }: TaskMoreMenuProps) {
  const { t } = useTranslation();
  const { canDeleteTasks } = useWorkspacePermission();

  return (
    <PopoverNext
      placement="bottom-end"
      content={
        <Menu className="min-w-56">
          <MenuItem
            onClick={actions.copyLink}
            className="sm:hidden"
            icon={<LinkIcon />}
            text={t("tasks:properties.copyTaskLink")}
          />
          <MenuItem
            onClick={actions.copyBranch}
            className="sm:hidden"
            icon={<GitBranchIcon />}
            text={t("tasks:properties.copyTaskBranch")}
          />
          <MenuItem
            onClick={actions.copyId}
            icon={<HashIcon />}
            text={t("navigation:shortcuts.items.copyTaskId")}
            labelElement={<ShortcutKeys id="copyTaskId" tone="muted" />}
          />
          <MenuItem
            onClick={actions.copyTitle}
            icon={<CopyIcon />}
            text={t("navigation:shortcuts.items.copyTaskTitle")}
            labelElement={<ShortcutKeys id="copyTaskTitle" tone="muted" />}
          />
          <MenuItem
            onClick={actions.copyMarkdown}
            icon={<FileTextIcon />}
            text={t("navigation:shortcuts.items.copyAsMarkdown")}
            labelElement={<ShortcutKeys id="copyAsMarkdown" tone="muted" />}
          />
          {canDeleteTasks() && (
            <>
              <MenuDivider />
              <MenuItem
                intent="danger"
                onClick={() => deleteHandle.open(null)}
                icon={<Trash2Icon />}
                text={t("tasks:delete.action")}
                labelElement={<ShortcutKeys id="deleteTask" tone="muted" />}
              />
            </>
          )}
        </Menu>
      }
      renderTarget={(props) => (
        <Button
          {...props}
          variant="minimal"
          size="small"
          aria-label={t("tasks:bulk.moreActions")}
          className="text-muted-foreground hover:text-foreground [&_svg]:size-[15px]"
        >
          <Ellipsis />
        </Button>
      )}
    />
  );
}