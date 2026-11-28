import { useTranslation } from "react-i18next";
import {
  getImportRunOutcome,
  getImportRunProgress,
} from "@/components/import/get-import-run-progress";
import { Tag } from "@blueprintjs/core";
import type { ImportRun } from "@/fetchers/import/get-import-run";

type ImportRunStatusBadgeProps = {
  run: Pick<ImportRun, "status" | "projects">;
};

export function ImportRunStatusBadge({ run }: ImportRunStatusBadgeProps) {
  const { t } = useTranslation();
  const progress = getImportRunProgress(run.projects);

  switch (getImportRunOutcome(run)) {
    case "running":
      return (
        <Tag intent="primary">
          {t("settings:workspaceImport.status.importing", {
            current: progress.current,
            total: progress.total,
          })}
        </Tag>
      );
    case "warnings":
      return (
        <Tag intent="warning">
          {t("settings:workspaceImport.status.warnings", {
            count: progress.warnings,
          })}
        </Tag>
      );
    case "partial":
      return (
        <Tag intent="warning">
          {t("settings:workspaceImport.status.partial", {
            done: progress.completed,
            total: progress.total,
          })}
        </Tag>
      );
    case "failed":
      return (
        <Tag intent="danger">
          {t("settings:workspaceImport.status.failed")}
        </Tag>
      );
    default:
      return (
        <Tag intent="success">
          {t("settings:workspaceImport.status.imported")}
        </Tag>
      );
  }
}
