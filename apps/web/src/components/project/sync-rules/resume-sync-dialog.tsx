import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
} from "@blueprintjs/core";
import type { SyncParams } from "@/fetchers/integration-sync/types";
import { useResumeSync } from "@/hooks/mutations/integration-sync/use-resume-sync";
import { useResumePreview } from "@/hooks/queries/integration-sync/use-resume-preview";

export function ResumeSyncDialog({
  param,
  linkId,
  taskId,
  onClose,
}: {
  param: SyncParams;
  linkId: string;
  taskId: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const preview = useResumePreview(param, linkId, taskId);
  const resume = useResumeSync(param, linkId);
  const data = preview.data;
  const choose = (source: "kaneo" | "provider") => {
    if (data)
      resume.mutate({ source, token: data.token }, { onSuccess: onClose });
  };
  return (
    <Dialog
      isOpen
      onClose={() => {
        if (!resume.isPending) onClose();
      }}
      title={t("settings:syncRules.reviewTitle")}
      isCloseButtonShown={!resume.isPending}
      className="sm:max-w-2xl"
    >
      <DialogBody>
        <p className="text-sm text-muted-foreground">
          {t("settings:syncRules.reviewHint")}
        </p>
        {preview.isPending && (
          <p role="status">{t("common:empty.loading")}</p>
        )}
        {(preview.isError || resume.isError) && (
          <div role="alert" className="space-y-3">
            <p className="text-sm text-destructive-foreground">
              {t("settings:syncRules.resumeError")}
            </p>
            <Button
              small
              variant="outlined"
              onClick={() => {
                resume.reset();
                void preview.refetch();
              }}
              text={t("settings:syncRules.refreshComparison")}
            />
          </div>
        )}
        {data && (
          <div className="space-y-4">
            <p className="text-sm font-medium">{data.task.title}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {(["local", "remote"] as const).map((side) => (
                <div
                  key={side}
                  className="min-w-0 space-y-3 rounded-lg border border-border bg-background p-3"
                >
                  <p className="text-xs font-medium text-muted-foreground">
                    {side === "local"
                      ? t("common:appName")
                      : t("settings:syncRules.repository")}
                  </p>
                  <p
                    className={
                      data.local.title !== data.remote.title
                        ? "break-words text-sm text-warning-foreground"
                        : "break-words text-sm"
                    }
                  >
                    {data[side].title}
                  </p>
                  <p className="text-xs">
                    {data[side].state === "closed"
                      ? t("settings:syncRules.closed")
                      : t("settings:syncRules.open")}
                  </p>
                  <div className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words text-xs text-muted-foreground">
                    {data[side].description ||
                      t("settings:syncRules.noDescription")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogBody>
      <DialogFooter
        className="flex-wrap"
        actions={
          <>
            <Button
              variant="outlined"
              disabled={resume.isPending}
              onClick={onClose}
              text={t("common:actions.cancel")}
            />
            <Button
              variant="outlined"
              disabled={
                !data ||
                preview.isFetching ||
                resume.isPending ||
                resume.isError ||
                preview.isError
              }
              onClick={() => choose("provider")}
              text={t("settings:syncRules.useRepository")}
            />
            <Button
              loading={resume.isPending}
              disabled={
                !data ||
                preview.isFetching ||
                resume.isError ||
                preview.isError
              }
              intent="primary"
              onClick={() => choose("kaneo")}
              text={t("settings:syncRules.useKaneo")}
            />
          </>
        }
      />
    </Dialog>
  );
}