import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDownIcon } from "@blueprintjs/icons/next";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { ImportRunStatusIcon } from "@/components/import/import-run-status-icon";
import {
  IMPORT_COUNT_LABEL_KEYS,
  summarizeImportCounts,
} from "@/components/import/summarize-import-counts";
import { Button, Collapse, Tag } from "@blueprintjs/core";
import type { ImportRunProject } from "@/fetchers/import/get-import-run";
import { cn } from "@/lib/cn";

type ImportRunProjectRowProps = {
  project: ImportRunProject;
  message: string | null;
  workspaceId: string;
};

export function ImportRunProjectRow({
  project,
  message,
  workspaceId,
}: ImportRunProjectRowProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const warnings =
    project.status === "completed" ? [...new Set(project.warnings)] : [];
  const warningsId = useId();

  const detail = (() => {
    switch (project.status) {
      case "completed": {
        const parts = summarizeImportCounts(project.counts).map((part) =>
          t(IMPORT_COUNT_LABEL_KEYS[part.key], { count: part.count }),
        );
        return parts.length > 0
          ? parts.join(" · ")
          : t("settings:workspaceImport.run.noTasks");
      }
      case "running":
        return message ?? t("settings:workspaceImport.run.starting");
      case "pending":
        return t("settings:workspaceImport.run.waiting");
      default:
        return project.error ?? t("settings:workspaceImport.run.notImported");
    }
  })();

  const trailing = (() => {
    switch (project.status) {
      case "completed":
        return project.projectId ? (
          <Button
            variant="outlined"
            size="small"
            className="w-18"
            aria-label={t("settings:workspaceImport.run.openProject", {
              name: project.name,
            })}
            onClick={() =>
              navigate({
                to: "/dashboard/workspace/$workspaceId/project/$projectId/board",
                params: { workspaceId, projectId: project.projectId! },
              })
            }
          >
            {t("settings:workspaceImport.run.open")}
          </Button>

        ) : null;
      case "running":
        return (
          <Tag>
            {t("settings:workspaceImport.run.importingBadge")}
          </Tag>
        );
      case "pending":
        return (
          <Tag minimal>
            {t("settings:workspaceImport.run.queued")}
          </Tag>
        );
      default:
        return (
          <Tag intent="danger">
            {t("settings:workspaceImport.run.failedBadge")}
          </Tag>
        );
    }
  })();

  return (
    <li>
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        <ImportRunStatusIcon status={project.status} />
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "truncate font-medium text-sm",
              project.status === "pending" && "text-muted-foreground",
            )}
          >
            {project.name}
          </p>
          <p
            className={cn(
              "text-xs",
              project.status === "failed"
                ? "text-destructive-foreground"
                : "text-muted-foreground",
            )}
          >
            {detail}
          </p>
        </div>
        {warnings.length > 0 ? (
          <Button
            variant="minimal"
            intent="warning"
            aria-expanded={open}
            aria-controls={warningsId}
            icon={
              <ChevronDownIcon
                aria-hidden="true"
                className={cn(
                  "transition-transform duration-200",
                  open && "rotate-180",
                )}
              />
            }
            onClick={() => setOpen((value) => !value)}
          >
            {t("settings:workspaceImport.run.warnings", {
              count: warnings.length,
            })}
          </Button>
        ) : null}
        <div className="flex w-22 shrink-0 justify-end">{trailing}</div>
      </div>
      {warnings.length > 0 ? (
        <Collapse isOpen={open}>
          <ul id={warningsId} className="space-y-1.5 pe-4 ps-12.5 pb-3.5">
            {warnings.map((warning) => (
              <li key={warning} className="flex items-start gap-2 text-xs">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-1 shrink-0 rounded-full bg-warning"
                />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </Collapse>
      ) : null}
    </li>
  );
}
