import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Callout,
  Dialog,
  DialogBody,
  DialogFooter,
  FormGroup,
  InputGroup,
} from "@blueprintjs/core";
import useCreateAdminUser from "@/hooks/mutations/admin/use-create-admin-user";
import useGetConfig from "@/hooks/queries/config/use-get-config";
import { getAccountSetupMode } from "./get-account-setup-mode";
import {
  buildCreateUserRequest,
  EMPTY_CREATE_USER_VALUES,
} from "./create-user-values";
import { InstanceRoleSelect } from "./instance-role-select";

type CreateUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreateUserDialog({
  open,
  onOpenChange,
}: CreateUserDialogProps) {
  const { t } = useTranslation();
  const { data: config } = useGetConfig();
  const mode = getAccountSetupMode(config);
  const [values, setValues] = useState(EMPTY_CREATE_USER_VALUES);
  const { mutateAsync: createUser, isPending } = useCreateAdminUser();
  const [nameError, setNameError] = useState(false);

  const close = () => {
    onOpenChange(false);
    setValues(EMPTY_CREATE_USER_VALUES);
    setNameError(false);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const request = buildCreateUserRequest(values);
    if (!request) {
      setNameError(!values.name.trim());
      return;
    }
    try {
      await createUser(request);
      close();
    } catch {
      return;
    }
  };

  const handleClose = () => {
    if (!isPending) close();
  };

  return (
    <Dialog
      isOpen={open}
      onClose={handleClose}
      title={t("settings:adminUsers.create.title")}
      isCloseButtonShown={!isPending}
      className="sm:max-w-md"
    >
      <form className="contents" onSubmit={handleSubmit}>
        <DialogBody>
          <div className="flex flex-col gap-4">
            <FormGroup
              label={t("settings:adminUsers.edit.name")}
              labelFor="admin-create-user-name"
              intent={nameError ? "danger" : undefined}
              helperText={
                nameError
                  ? t("settings:adminUsers.create.nameRequired")
                  : undefined
              }
            >
              <InputGroup
                id="admin-create-user-name"
                name="name"
                type="text"
                autoComplete="off"
                required
                maxLength={200}
                intent={nameError ? "danger" : undefined}
                value={values.name}
                onChange={(event) => {
                  setValues((current) => ({
                    ...current,
                    name: event.target.value,
                  }));
                  setNameError(false);
                }}
              />
            </FormGroup>
            <FormGroup
              label={t("settings:adminUsers.edit.email")}
              labelFor="admin-create-user-email"
            >
              <InputGroup
                id="admin-create-user-email"
                name="email"
                type="email"
                autoComplete="off"
                required
                maxLength={254}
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
              labelFor="admin-create-user-role"
            >
              <InstanceRoleSelect
                id="admin-create-user-role"
                value={values.role}
                onValueChange={(role) =>
                  setValues((current) => ({ ...current, role }))
                }
              />
            </FormGroup>
            {mode === "noEmail" ? (
              <Callout intent="warning" icon="info-sign">
                {t("settings:adminUsers.create.hintNoEmail")}
              </Callout>
            ) : null}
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
                    ? t("settings:adminUsers.create.creating")
                    : t("settings:adminUsers.create.submit")
                }
              />
            </>
          }
        />
      </form>
    </Dialog>
  );
}