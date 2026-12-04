import { INSTANCE_ROLE_NAME_PATTERN } from "@kaneo/permissions";
import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  FormGroup,
  InputGroup,
} from "@blueprintjs/core";
import type { AdminRole, AdminRoleValues } from "@/fetchers/admin/role-types";
import useCreateAdminRole from "@/hooks/mutations/admin/use-create-admin-role";
import useUpdateAdminRole from "@/hooks/mutations/admin/use-update-admin-role";
import { RolePermissionFields } from "./role-permission-fields";

type RoleDialogProps = {
  open: boolean;
  /** The role to edit, or null to create one. */
  role: AdminRole | null;
  onOpenChange: (open: boolean) => void;
};

const EMPTY_VALUES: AdminRoleValues = { name: "", permissions: [] };

export function RoleDialog({ open, role, onOpenChange }: RoleDialogProps) {
  const { t } = useTranslation();
  // The parent remounts the dialog for each role it opens.
  const [values, setValues] = useState<AdminRoleValues>(() =>
    role ? { name: role.name, permissions: role.permissions } : EMPTY_VALUES,
  );
  const create = useCreateAdminRole();
  const update = useUpdateAdminRole();
  const isPending = create.isPending || update.isPending;

  const name = values.name.trim();
  const isNameValid = INSTANCE_ROLE_NAME_PATTERN.test(name);
  const showNameError = name !== "" && !isNameValid;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isNameValid) return;
    const request = { name, permissions: values.permissions };
    try {
      if (role) await update.mutateAsync({ roleId: role.id, ...request });
      else await create.mutateAsync(request);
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
      title={
        role
          ? t("settings:adminRoles.dialog.editTitle")
          : t("settings:adminRoles.dialog.createTitle")
      }
      isCloseButtonShown={!isPending}
      className="sm:max-w-md"
    >
      <form className="contents" onSubmit={handleSubmit}>
        <DialogBody>
          <div className="flex flex-col gap-5">
            <FormGroup
              label={t("settings:adminRoles.dialog.name")}
              labelFor="admin-role-name"
              helperText={
                showNameError
                  ? t("settings:adminRoles.dialog.nameHint")
                  : undefined
              }
              intent={showNameError ? "danger" : undefined}
            >
              <InputGroup
                id="admin-role-name"
                name="name"
                required
                autoComplete="off"
                maxLength={32}
                placeholder="support"
                intent={showNameError ? "danger" : undefined}
                value={values.name}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    name: event.target.value.toLowerCase(),
                  }))
                }
              />
            </FormGroup>
            <RolePermissionFields
              value={values.permissions}
              disabled={isPending}
              onChange={(permissions) =>
                setValues((current) => ({ ...current, permissions }))
              }
            />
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
                disabled={isPending || !isNameValid}
                text={
                  role
                    ? t("settings:adminRoles.dialog.save")
                    : t("settings:adminRoles.dialog.create")
                }
              />
            </>
          }
        />
      </form>
    </Dialog>
  );
}