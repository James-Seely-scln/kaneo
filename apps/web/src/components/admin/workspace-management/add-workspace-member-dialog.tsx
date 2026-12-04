import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  FormGroup,
} from "@blueprintjs/core";
import useAddAdminWorkspaceMember from "@/hooks/mutations/admin/use-add-admin-workspace-member";
import type { AdminUser } from "@/hooks/queries/admin/use-admin-users";
import InstanceUserCombobox from "./instance-user-combobox";
import WorkspaceRoleSelect from "./workspace-role-select";

const DEFAULT_ROLE = "member";

type Props = {
  workspace: { id: string; name: string } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberIds: ReadonlySet<string>;
  roleOptions: readonly string[];
};

function AddWorkspaceMemberDialog({
  workspace,
  open,
  onOpenChange,
  memberIds,
  roleOptions,
}: Props) {
  const { t } = useTranslation();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [role, setRole] = useState(DEFAULT_ROLE);
  const [wasOpen, setWasOpen] = useState(open);
  const { mutateAsync: addMember, isPending } = useAddAdminWorkspaceMember();

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setUser(null);
      setRole(DEFAULT_ROLE);
    }
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!workspace || !user) return;

    try {
      await addMember({ workspaceId: workspace.id, userId: user.id, role });
      onOpenChange(false);
    } catch {
      return;
    }
  };

  const handleClose = () => {
    if (!isPending) onOpenChange(false);
  };

  return (
    <Dialog
      isOpen={open}
      onClose={handleClose}
      title={t("settings:adminWorkspaces.addMember.title")}
      isCloseButtonShown={!isPending}
      className="sm:max-w-md"
    >
      <form className="contents" onSubmit={handleSubmit}>
        <DialogBody>
          <p className="text-muted-foreground text-sm mb-3">
            {t("settings:adminWorkspaces.addMember.description", {
              name: workspace?.name ?? "",
            })}
          </p>
          <div className="flex flex-col gap-4">
            <FormGroup
              label={t("settings:adminWorkspaces.addMember.user")}
              labelFor="admin-workspace-add-user"
            >
              <InstanceUserCombobox
                id="admin-workspace-add-user"
                value={user}
                onValueChange={setUser}
                memberIds={memberIds}
                disabled={isPending}
              />
            </FormGroup>
            <FormGroup
              label={t("settings:adminWorkspaces.addMember.role")}
              labelFor="admin-workspace-add-role"
            >
              <WorkspaceRoleSelect
                id="admin-workspace-add-role"
                value={role}
                options={roleOptions}
                onValueChange={setRole}
                disabled={isPending}
              />
            </FormGroup>
          </div>
        </DialogBody>
        <DialogFooter
          actions={
            <>
              <Button
                type="button"
                variant="outlined"
                disabled={isPending}
                onClick={handleClose}
                text={t("common:actions.cancel")}
              />
              <Button
                type="submit"
                intent="primary"
                disabled={!user || isPending}
                text={
                  isPending
                    ? t("settings:adminWorkspaces.addMember.adding")
                    : t("settings:adminWorkspaces.addMember.submit")
                }
              />
            </>
          }
        />
      </form>
    </Dialog>
  );
}

export default AddWorkspaceMemberDialog;