import { IconNext } from "@blueprintjs/core";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";

type PluginFailedMessageProps = {
  className?: string;
};

export function PluginFailedMessage({ className }: PluginFailedMessageProps) {
  const { t } = useTranslation();

  return (
    <p
      role="alert"
      className={cn(
        "flex items-center gap-1.5 text-xs text-muted-foreground",
        className,
      )}
    >
      <IconNext icon="triangle-exclamation" intent="warning" />
      {t("common:plugins.failedToLoad")}
    </p>
  );
}
