import {
  ChevronRight,
  FolderGit,
  GitMerge,
  GitPullRequest,
  Link,
  X,
} from "lucide-react";
import { type SubmitEvent, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GithubIcon } from "@/components/icons/github-icon";
import { GitlabIcon } from "@/components/icons/gitlab-icon";
import { SectionAddButton } from "@/components/task/sections/section-add-button";
import { SectionHeader } from "@/components/task/sections/section-header";
import { sectionRowClass } from "@/components/task/sections/section-row-class";
import {
  Button,
  Collapse,
  Dialog,
  DialogBody,
  DialogFooter,
  FormGroup,
  InputGroup,
} from "@blueprintjs/core";
import useCreateExternalLink from "@/hooks/mutations/external-link/use-create-external-link";
import useDeleteExternalLink from "@/hooks/mutations/external-link/use-delete-external-link";
import { useWorkspacePermission } from "@/hooks/use-workspace-permission";
import { cn } from "@/lib/cn";
import type { ExternalLink } from "@/types/external-link";
import { linkHost } from "./link-host";

interface ExternalLinksAccordionProps {
  taskId: string;
  externalLinks: ExternalLink[];
  isLoading?: boolean;
}

function isGiteaResourceLink(link: ExternalLink) {
  if (link.integration?.type === "gitea") {
    return true;
  }

  const from = link.metadata?.createdFrom;
  return from === "gitea" || from === "gitea-import";
}

function isGitlabResourceLink(link: ExternalLink) {
  if (link.integration?.type === "gitlab") {
    return true;
  }
  const from = link.metadata?.createdFrom;
  return from === "gitlab" || from === "gitlab-import";
}

export function ExternalLinksAccordion({
  taskId,
  externalLinks,
  isLoading,
}: ExternalLinksAccordionProps) {
  const { t } = useTranslation();
  const { canUpdateTasks } = useWorkspacePermission();
  const canAddResource = canUpdateTasks();
  const [isOpen, setIsOpen] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");

  const createExternalLink = useCreateExternalLink();
  const deleteExternalLink = useDeleteExternalLink();

  const linksWithoutRedundantBranches = useMemo(() => {
    const hasPR = externalLinks.some(
      (link) => link.resourceType === "pull_request",
    );

    if (hasPR) {
      return externalLinks.filter(
        (link) =>
          link.resourceType !== "branch" ||
          link.integration?.type === "tangled",
      );
    }

    return externalLinks;
  }, [externalLinks]);

  const resetForm = () => {
    setUrl("");
    setTitle("");
  };

  const handleClose = () => {
    if (createExternalLink.isPending) return;
    setIsDialogOpen(false);
    resetForm();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canAddResource || createExternalLink.isPending) return;

    createExternalLink.mutate(
      {
        taskId,
        url,
        ...(title.trim() ? { title: title.trim() } : {}),
      },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          resetForm();
        },
      },
    );
  };

  const getStatusBadge = (link: ExternalLink) => {
    const isMerged = link.metadata?.merged === true;
    const isDraft = link.metadata?.draft === true;
    const isPR = link.resourceType === "pull_request";
    const isIssue = link.resourceType === "issue";
    const isBranch = link.resourceType === "branch";

    if (isIssue && link.metadata?.syncFilterPaused === true) {
      return (
        <span className="text-xs font-medium text-warning-foreground">
          {t("settings:syncRules.paused")}
        </span>
      );
    }

    if (isIssue) {
      return (
        <span className="text-xs font-medium text-muted-foreground">
          {t("settings:externalLinks.issue")}
        </span>
      );
    }

    if (isBranch) {
      return (
        <span className="text-xs font-medium text-muted-foreground">
          {t("settings:externalLinks.branch")}
        </span>
      );
    }

    if (!isPR) return null;

    if (isMerged) {
      return (
        <span className="flex items-center gap-1 font-medium text-info-foreground text-xs">
          <GitMerge className="size-3" />
          {t("settings:externalLinks.merged")}
        </span>
      );
    }

    if (isDraft) {
      return (
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <GitPullRequest className="size-3" />
          {t("settings:externalLinks.draft")}
        </span>
      );
    }

    return (
      <span className="flex items-center gap-1 font-medium text-success-foreground text-xs">
        <GitPullRequest className="size-3" />
        {t("settings:externalLinks.open")}
      </span>
    );
  };

  return (
    <>
      <section className="flex flex-col gap-1">
        <SectionHeader
          title={
            <button
              type="button"
              data-task-action="resources"
              className="flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setIsOpen((open) => !open)}
            >
              {t("settings:externalLinks.resources")}
              {!isOpen && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3 text-muted-foreground"
                />
              )}
            </button>
          }
          meta={
            linksWithoutRedundantBranches.length > 0 && (
              <span className="text-muted-foreground text-xs tabular-nums">
                {linksWithoutRedundantBranches.length}
              </span>
            )
          }
          action={
            canAddResource && (
              <SectionAddButton
                data-task-action="addLink"
                aria-label={t("settings:externalLinks.addResource")}
                title={t("settings:externalLinks.addResource")}
                onClick={() => setIsDialogOpen(true)}
              />
            )
          }
        />

        <Collapse isOpen={isOpen}>
          {isLoading ? null : linksWithoutRedundantBranches.length > 0 ? (
            <div className="flex flex-col">
              {linksWithoutRedundantBranches.map((link) => {
                const isUrl = link.resourceType === "url";
                const removable =
                  canAddResource && link.integrationId === null && isUrl;

                return (
                  <div key={link.id} className={sectionRowClass}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 flex-1 items-center gap-2.5 self-stretch outline-none focus-visible:underline"
                    >
                      {isGiteaResourceLink(link) ? (
                        <FolderGit className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : isGitlabResourceLink(link) ? (
                        <GitlabIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : isUrl ? (
                        <Link className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <GithubIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 shrink truncate text-[13px] text-foreground/85 group-hover:text-foreground">
                        {link.title || link.externalId}
                      </span>
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-muted-foreground/70 text-xs",
                          !isUrl && "font-mono",
                        )}
                      >
                        {isUrl
                          ? linkHost(link.url)
                          : link.resourceType !== "branch" &&
                          `#${link.externalId}`}
                      </span>
                      {getStatusBadge(link)}
                    </a>
                    {removable && (
                      <Button
                        minimal
                        small
                        aria-label={t("settings:externalLinks.remove", {
                          title: link.title || link.url,
                        })}
                        disabled={deleteExternalLink.isPending}
                        onClick={() =>
                          deleteExternalLink.mutate({ taskId, id: link.id })
                        }
                        icon={<X aria-hidden="true" className="size-3.5" />}
                        className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="px-2 py-1 text-muted-foreground text-xs">
              {t("settings:externalLinks.empty")}
            </p>
          )}
        </Collapse>
      </section>

      <Dialog
        isOpen={isDialogOpen && canAddResource}
        onClose={handleClose}
        title={t("settings:externalLinks.addResource")}
      >
        <form className="contents" onSubmit={handleSubmit}>
          <DialogBody>
            <FormGroup
              label={t("settings:externalLinks.url")}
              labelFor="external-resource-url"
            >
              <InputGroup
                id="external-resource-url"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                required
                autoFocus
              />
            </FormGroup>

            <FormGroup
              label={t("settings:externalLinks.titleOptional")}
              labelFor="external-resource-title"
            >
              <InputGroup
                id="external-resource-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
              />
            </FormGroup>
          </DialogBody>

          <DialogFooter
            actions={
              <>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleClose}
                  disabled={createExternalLink.isPending}
                  text={t("settings:externalLinks.cancel")}
                />

                <Button
                  type="submit"
                  intent="primary"
                  disabled={createExternalLink.isPending || !url.trim()}
                  text={
                    createExternalLink.isPending
                      ? t("settings:externalLinks.adding")
                      : t("settings:externalLinks.addResource")
                  }
                />
              </>
            }
          />
        </form>
      </Dialog>
    </>
  );
}