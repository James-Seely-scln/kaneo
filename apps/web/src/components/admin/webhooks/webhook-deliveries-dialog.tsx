import { getWebhookErrorLabel } from "./get-webhook-error-label";
import { useTranslation } from "react-i18next";
import { DirectoryErrorRow } from "@/components/admin/directory/directory-error-row";
import { getAuditActionLabel } from "@/components/admin/audit-log/get-audit-action-label";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  Intent,
  Tag,
} from "@blueprintjs/core";
import useAdminWebhookDeliveries from "@/hooks/queries/admin/use-admin-webhook-deliveries";
import { SettingsRowsSkeleton } from "@/components/settings/settings-rows-skeleton";

export function WebhookDeliveriesDialog({
  webhookId,
  onClose,
}: {
  webhookId: string;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, refetch } = useAdminWebhookDeliveries(
    webhookId,
    true,
  );
  return (
    <Dialog
      isOpen
      onClose={onClose}
      title={t("settings:adminWebhooks.deliveries")}
      className="sm:max-w-xl"
    >
      <DialogBody>
        {isLoading ? <SettingsRowsSkeleton rows={3} /> : null}
        {isError ? (
          <DirectoryErrorRow
            message={t("settings:adminWebhooks.loadError")}
            retryLabel={t("settings:adminUsers.retry")}
            onRetry={() => refetch()}
          />
        ) : null}
        {data?.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("settings:adminWebhooks.noDeliveries")}
          </p>
        ) : null}
        <ul className="divide-y divide-border">
          {data?.map((delivery) => (
            <li
              key={delivery.id}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium">
                  {getAuditActionLabel(delivery.action, t)}
                </p>
                <time
                  dateTime={delivery.createdAt}
                  className="text-xs text-muted-foreground"
                >
                  {new Date(delivery.createdAt).toLocaleString(i18n.language)}
                </time>
                <p className="text-xs text-muted-foreground">
                  {t("settings:adminWebhooks.attempts", {
                    count: delivery.attempts,
                  })}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Tag
                  intent={
                    delivery.state === "succeeded"
                      ? Intent.SUCCESS
                      : delivery.state === "failed"
                        ? Intent.DANGER
                        : Intent.PRIMARY
                  }
                >
                  {delivery.state === "succeeded"
                    ? t("settings:adminWebhooks.succeeded")
                    : delivery.state === "failed"
                      ? t("settings:adminWebhooks.failed")
                      : t("settings:adminWebhooks.pending")}
                </Tag>
                {delivery.statusCode ? (
                  <span className="font-mono text-xs">
                    {t("settings:adminWebhooks.httpStatus", {
                      status: delivery.statusCode,
                    })}
                  </span>
                ) : null}
                {delivery.errorCode ? (
                  <span className="text-xs text-muted-foreground">
                    {getWebhookErrorLabel(delivery.errorCode, t)}
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </DialogBody>
      <DialogFooter
        actions={
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            text={t("common:actions.close")}
          />
        }
      />
    </Dialog>
  );
}