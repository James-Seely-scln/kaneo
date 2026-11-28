import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { AUDIT_LOG_CATEGORIES } from "@/components/admin/audit-log/audit-log-categories";
import {
  Button,
  Checkbox,
  Dialog,
  DialogBody,
  DialogFooter,
  FormGroup,
  InputGroup,
  Switch,
} from "@blueprintjs/core";
import { createAdminWebhook } from "@/fetchers/admin/create-admin-webhook";
import { updateAdminWebhook } from "@/fetchers/admin/update-admin-webhook";
import type {
  AdminWebhook,
  AdminWebhookValues,
} from "@/fetchers/admin/webhook-types";
import useAdminWebhookMutation from "@/hooks/mutations/admin/use-admin-webhook-mutation";

type Props = {
  webhook: AdminWebhook | null;
  onClose: () => void;
  onSecret: (secret: string) => void;
};

export function WebhookDialog({ webhook, onClose, onSecret }: Props) {
  const { t } = useTranslation();
  const [values, setValues] = useState<AdminWebhookValues>(
    webhook ?? { url: "", categories: [], enabled: true },
  );
  const create = useAdminWebhookMutation(createAdminWebhook);
  const update = useAdminWebhookMutation(updateAdminWebhook);
  const pending = create.isPending || update.isPending;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.categories.length) return;
    try {
      if (webhook)
        await update.mutateAsync({ ...values, webhookId: webhook.id });
      else {
        const result = await create.mutateAsync(values);
        onSecret(result.secret);
        create.reset();
      }
      onClose();
    } catch {
      return;
    }
  };

  const handleClose = () => {
    if (!pending) onClose();
  };

  return (
    <Dialog
      isOpen
      onClose={handleClose}
      isCloseButtonShown={false}
      style={{ maxWidth: 448 }}
      title={
        webhook
          ? t("settings:adminWebhooks.edit")
          : t("settings:adminWebhooks.add")
      }
    >
      <form id="webhook-form" onSubmit={submit}>
        <DialogBody>
          <div className="space-y-5">
            <FormGroup
              label={t("settings:adminWebhooks.url")}
              labelFor="webhook-url"
            >
              <InputGroup
                id="webhook-url"
                type="url"
                required
                maxLength={2048}
                autoComplete="off"
                placeholder="https://"
                value={values.url}
                disabled={pending}
                onChange={(e) =>
                  setValues({ ...values, url: e.target.value })
                }
                fill
              />
            </FormGroup>

            <fieldset className="space-y-3" disabled={pending}>
              <legend className="mb-3 text-sm font-medium">
                {t("settings:adminWebhooks.categories")}
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {AUDIT_LOG_CATEGORIES.filter(
                  (category) => category.value !== "",
                ).map(({ value, labelKey }) => (
                  <Checkbox
                    key={value}
                    checked={values.categories.includes(value)}
                    disabled={pending}
                    label={t(labelKey)}
                    onChange={(e) =>
                      setValues({
                        ...values,
                        categories: e.currentTarget.checked
                          ? [...values.categories, value]
                          : values.categories.filter(
                            (category) => category !== value,
                          ),
                      })
                    }
                  />
                ))}
              </div>
            </fieldset>

            <Switch
              alignIndicator="right"
              checked={values.enabled}
              disabled={pending}
              label={t("settings:adminWebhooks.enabled")}
              onChange={(e) =>
                setValues({ ...values, enabled: e.currentTarget.checked })
              }
            />
          </div>
        </DialogBody>

        <DialogFooter
          actions={
            <>
              <Button
                onClick={handleClose}
                variant="outlined"
                disabled={pending}
              >
                {t("common:actions.cancel")}
              </Button>
              <Button
                type="submit"
                form="webhook-form"
                disabled={
                  pending || !values.categories.length || !values.url
                }
              >
                {webhook
                  ? t("settings:adminWebhooks.save")
                  : t("settings:adminWebhooks.add")}
              </Button>
            </>
          }
        />
      </form>
    </Dialog>
  );
}