import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Button, Dialog, DialogBody, DialogFooter } from "@blueprintjs/core";
import { KeyRoundIcon } from "lucide-react";
import { useMemo } from "react";
import { type Path, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  type ChangePasswordFormValues,
  createChangePasswordSchema,
} from "@/components/account/change-password/create-change-password-schema";
import { PasswordInput } from "@/components/account/change-password/password-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import useChangePassword from "@/hooks/mutations/use-change-password";
import { toast } from "@/lib/toast";

const EMPTY_VALUES: ChangePasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const FIELDS: Array<{
  name: Path<ChangePasswordFormValues>;
  labelKey: string;
  placeholderKey: string;
  autoComplete: string;
}> = [
    {
      name: "currentPassword",
      labelKey: "settings:securityPage.currentPassword",
      placeholderKey: "settings:securityPage.currentPasswordPlaceholder",
      autoComplete: "current-password",
    },
    {
      name: "newPassword",
      labelKey: "settings:securityPage.newPassword",
      placeholderKey: "settings:securityPage.newPasswordPlaceholder",
      autoComplete: "new-password",
    },
    {
      name: "confirmPassword",
      labelKey: "settings:securityPage.confirmPassword",
      placeholderKey: "settings:securityPage.confirmPasswordPlaceholder",
      autoComplete: "new-password",
    },
  ];

type ChangePasswordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ChangePasswordDialog({
  open,
  onOpenChange,
}: ChangePasswordDialogProps) {
  const { t } = useTranslation();
  const { mutateAsync: changePassword, isPending } = useChangePassword();
  const schema = useMemo(() => createChangePasswordSchema(t), [t]);
  const form = useForm<ChangePasswordFormValues>({
    resolver: standardSchemaResolver(schema),
    mode: "onChange",
    defaultValues: EMPTY_VALUES,
  });

  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset(EMPTY_VALUES);
    onOpenChange(next);
  };

  const onSubmit = async (values: ChangePasswordFormValues) => {
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success(t("settings:securityPage.updateSuccess"), {
        icon: KeyRoundIcon,
      });
      handleOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:securityPage.updateError"),
      );
    }
  };

  return (
    <Dialog
      isOpen={open}
      onClose={() => handleOpenChange(false)}
      title={t("settings:securityPage.dialogTitle")}
      aria-describedby="change-password-desc"
    >
      <p id="change-password-desc">
        {t("settings:securityPage.dialogDescription")}
      </p>
      <Form {...form}>
        <form
          id="change-password-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <DialogBody>
            {FIELDS.map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t(item.labelKey)}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        field={field}
                        autoComplete={item.autoComplete}
                        placeholder={t(item.placeholderKey)}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            ))}
          </DialogBody>
          <DialogFooter
            actions={
              <>
                <Button
                  type="button"
                  variant="outlined"
                  disabled={isPending}
                  onClick={() => handleOpenChange(false)}
                >
                  {t("common:actions.cancel")}
                </Button>
                <Button
                  type="submit"
                  form="change-password-form"
                  intent="primary"
                  disabled={!form.formState.isValid || isPending}
                >
                  {isPending
                    ? t("settings:securityPage.submitting")
                    : t("settings:securityPage.submit")}
                </Button>
              </>
            }
          />
        </form>
      </Form>
    </Dialog>
  );
}