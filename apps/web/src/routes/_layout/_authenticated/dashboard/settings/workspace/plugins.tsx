import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Card, Switch, Tag } from "@blueprintjs/core";
import PageTitle from "@/components/page-title";
import { PluginSettingsForm } from "@/components/plugins/settings/plugin-settings-form";
import { PluginSettingsPanel } from "@/components/plugins/settings/plugin-settings-panel";
import { PluginStatusBadge } from "@/components/plugins/settings/plugin-status-badge";
import { PluginsEmptyState } from "@/components/plugins/settings/plugins-empty-state";
import { SettingsPage } from "@/components/settings/settings-page";
import { Spinner } from "@/components/ui/spinner";
import { useUpdatePluginWorkspace } from "@/hooks/mutations/plugin/use-update-plugin-workspace";
import { useGetPlugins } from "@/hooks/queries/plugin/use-get-plugins";
import { useWorkspacePermission } from "@/hooks/use-workspace-permission";
import { PluginApiError } from "@/lib/plugins/plugin-api-error";
import { usePlugins } from "@/lib/plugins/runtime/plugins-context";
import type { RuntimePlugin } from "@/lib/plugins/runtime/select-contributions";
import { toast } from "@/lib/toast";
import type { InstalledPlugin } from "@/types/plugin";

export const Route = createFileRoute(
  "/_layout/_authenticated/dashboard/settings/workspace/plugins",
)({
  component: RouteComponent,
});

function PluginCard({
  plugin,
  runtime,
  workspaceId,
  canEdit,
}: {
  plugin: InstalledPlugin;
  runtime: RuntimePlugin | undefined;
  workspaceId: string;
  canEdit: boolean;
}) {
  const { t } = useTranslation();
  const { mutateAsync, isPending, variables } = useUpdatePluginWorkspace();
  const [enableErrors, setEnableErrors] = useState<Record<string, string>>({});
  const enabled =
    isPending && variables?.enabled !== undefined
      ? variables.enabled
      : plugin.workspace?.enabled === true;
  const headingId = `plugin-${plugin.id}-name`;
  const formKey = JSON.stringify([
    plugin.version,
    plugin.workspace?.settings ?? null,
    plugin.workspace?.configuredSecrets ?? null,
  ]);

  const handleEnabledChange = async (checked: boolean) => {
    setEnableErrors({});
    try {
      await mutateAsync({
        pluginId: plugin.id,
        workspaceId,
        enabled: checked,
      });
      toast.success(
        t(
          checked
            ? "settings:workspacePlugins.toast.enabled"
            : "settings:workspacePlugins.toast.disabled",
          { name: plugin.name },
        ),
      );
    } catch (error) {
      if (error instanceof PluginApiError) setEnableErrors(error.fieldErrors);
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:workspacePlugins.toast.updateError"),
      );
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h5 id={headingId} className="!mb-0 !text-base">
              {plugin.name}
            </h5>
            <Tag minimal>{plugin.version}</Tag>
            {plugin.official ? (
              <Tag>{t("settings:workspacePlugins.builtIn")}</Tag>
            ) : null}
            {enabled && runtime ? (
              <PluginStatusBadge state={runtime.state} />
            ) : null}
          </div>
          {plugin.description ? (
            <p className="text-xs text-muted-foreground">
              {plugin.description}
            </p>
          ) : null}
          <p className="font-mono text-[11px] text-muted-foreground/80">
            {plugin.packageName}
          </p>
          {enabled && runtime?.state.status === "failed" ? (
            <p className="break-words text-xs text-destructive-foreground">
              {runtime.state.error.message}
            </p>
          ) : null}
        </div>
        <Switch
          checked={enabled}
          disabled={!canEdit || isPending}
          aria-label={t("settings:workspacePlugins.enable", {
            name: plugin.name,
          })}
          onChange={(e) => void handleEnabledChange(e.target.checked)}
        />
      </div>

      {Object.keys(plugin.settings).length > 0 ? (
        <>
          <div className="w-px bg-border" />
          <PluginSettingsForm
            key={formKey}
            plugin={plugin}
            workspaceId={workspaceId}
            canEdit={canEdit}
            externalErrors={enableErrors}
            onSaved={() => setEnableErrors({})}
          />
        </>
      ) : null}

      {enabled && runtime ? (
        <PluginSettingsPanel runtime={runtime} workspaceId={workspaceId} />
      ) : null}
    </Card>
  );
}

function RouteComponent() {
  const { t } = useTranslation();
  const { workspace, canManageSettings } = useWorkspacePermission();
  const workspaceId = workspace?.id;
  const canEdit = canManageSettings();
  const { data, isPending, isError } = useGetPlugins(workspaceId);
  const { plugins: runtimePlugins } = usePlugins();
  const installed = data?.plugins ?? [];

  return (
    <>
      <PageTitle title={t("settings:workspacePlugins.pageTitle")} />
      <SettingsPage
        title={t("settings:workspacePlugins.title")}
        description={t("settings:workspacePlugins.subtitle")}
      >
        {!workspaceId || isPending ? (
          <div className="flex justify-center py-8">
            <Spinner className="size-5 text-muted-foreground" />
          </div>
        ) : isError ? (
          <p role="alert" className="text-sm text-destructive-foreground">
            {t("settings:workspacePlugins.loadError")}
          </p>
        ) : installed.length === 0 ? (
          <PluginsEmptyState />
        ) : (
          <div className="space-y-4">
            {installed.map((plugin) => (
              <PluginCard
                key={`${workspaceId}:${plugin.id}`}
                plugin={plugin}
                runtime={runtimePlugins.find(
                  (runtime) => runtime.plugin.id === plugin.id,
                )}
                workspaceId={workspaceId}
                canEdit={canEdit}
              />
            ))}
          </div>
        )}
      </SettingsPage>
    </>
  );
}