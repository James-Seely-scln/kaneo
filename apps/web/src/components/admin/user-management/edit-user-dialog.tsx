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
import useUpdateAdminUser from "@/hooks/mutations/admin/use-update-admin-user";
import type { AdminUser } from "@/hooks/queries/admin/use-admin-users";
import {
  buildUserUpdate,
  EMPTY_EDIT_USER_VALUES,
  getEditUserValues,
} from "./edit-user-values";
import { InstanceRoleSelect } from "./instance-role-select";
import { UserAccountFacts } from "./user-account-facts";
import { UserAvatarField } from "./user-avatar-field";

type EditUserDialogProps = {
  user: AdminUser | null;
  currentUserId: string | undefined;
  onClose: () => void;
};

export function EditUserDialog({
  user,
  currentUserId,
  onClose,
}: EditUserDialogProps) {
  const { t } = useTranslation();
  const [previousUser, setPreviousUser] = useState(user);
  const [editedUser, setEditedUser] = useState(user);
  const [values, setValues] = useState(() =>
    user ? getEditUserValues(user) : EMPTY_EDIT_USER_VALUES,
  );
  const { mutateAsync: updateUser, isPending } = useUpdateAdminUser();

  if (user !== previousUser) {
    setPreviousUser(user);
    if (user) {
      setEditedUser(user);
      setValues(getEditUserValues(user));
    }
  }

  const isSelf = editedUser !== null && editedUser.id === currentUserId;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editedUser) return;

    const update = buildUserUpdate(editedUser, values, currentUserId);
    if (!update) return;

    try {
      await updateUser(update);
      onClose();
    } catch {
      return;
    }
  };

  const handleClose = () => {
    if (!isPending) onClose();
  };

  return (
    <Dialog
      isOpen={user !== null}
      onClose={handleClose}
      title={t("settings:adminUsers.edit.title")}
      isCloseButtonShown={!isPending}
      className="sm:max-w-md"
    >
      <form className="contents" onSubmit={handleSubmit}>
        <DialogBody>
          <div className="flex flex-col gap-4">
            <p className="text-muted-foreground text-sm">
              {t("settings:adminUsers.edit.description")}
            </p>
            {editedUser ? (
              <UserAvatarField key={editedUser.id} user={editedUser} />
            ) : null}
            <FormGroup
              label={t("settings:adminUsers.edit.name")}
              labelFor="admin-user-name"
            >
              <InputGroup
                id="admin-user-name"
                name="name"
                type="text"
                required
                value={values.name}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
            </FormGroup>
            <FormGroup
              label={t("settings:adminUsers.edit.email")}
              labelFor="admin-user-email"
            >
              <InputGroup
                id="admin-user-email"
                name="email"
                type="email"
                required
                value={values.email}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
              />
            </FormGroup>
            <FormGroup
              label={t("settings:adminUsers.edit.role")}
              labelFor="admin-user-role"
              helperText={
                isSelf
                  ? t("settings:adminUsers.edit.selfRoleHint")
                  : undefined
              }
            >
              <InstanceRoleSelect
                id="admin-user-role"
                value={values.role}
                disabled={isSelf}
                onValueChange={(role) =>
                  setValues((current) => ({ ...current, role }))
                }
              />
            </FormGroup>
            {editedUser ? <UserAccountFacts user={editedUser} /> : null}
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
                disabled={isPending}
                text={
                  isPending
                    ? t("settings:adminUsers.edit.saving")
                    : t("settings:adminUsers.edit.save")
                }
              />
            </>
          }
        />
      </form>
    </Dialog>
  );
}