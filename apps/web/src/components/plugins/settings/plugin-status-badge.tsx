import { useTranslation } from "react-i18next";
import { Tag } from "@blueprintjs/core";
import type { PluginLoadState } from "@/store/plugin-runtime";

type PluginStatusBadgeProps = {
  state: PluginLoadState;
};

export function PluginStatusBadge({ state }: PluginStatusBadgeProps) {
  const { t } = useTranslation();

  if (state.status === "failed") {
    return (
      <Tag intent="danger">
        {t("settings:workspacePlugins.status.failed")}
      </Tag>
    );
  }

  if (state.status === "loaded") {
    return (
      <Tag intent="success">
        {t("settings:workspacePlugins.status.loaded")}
      </Tag>
    );
  }

  return (
    <Tag intent="primary">
      {t("settings:workspacePlugins.status.loading")}
    </Tag>
  );
}
