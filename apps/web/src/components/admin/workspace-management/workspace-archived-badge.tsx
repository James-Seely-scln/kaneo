import { useTranslation } from "react-i18next";
import { Tag } from "@blueprintjs/core";

export function WorkspaceArchivedBadge() {
  const { t } = useTranslation();

  return (
    <Tag intent="warning" className="shrink-0 px-1.5">
      {t("settings:adminWorkspaces.archived")}
    </Tag>
  );
}
