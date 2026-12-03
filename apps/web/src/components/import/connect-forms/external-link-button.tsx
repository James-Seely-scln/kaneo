import { SquareArrowUpRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { AnchorButton, Button } from "@blueprintjs/core";

type ExternalLinkButtonProps = {
  href: string | null;
  size?: "small" | "large";
  className?: string;
  children: ReactNode;
};

export function ExternalLinkButton({
  href,
  size = "small",
  className,
  children,
}: ExternalLinkButtonProps) {
  const { t } = useTranslation();

  const endIcon = (
    <SquareArrowUpRightIcon aria-hidden="true" className="size-3.5" />
  );

  const content = (
    <>
      {children}
      <span className="sr-only">
        {t("settings:workspaceImport.opensInNewTab")}
      </span>
    </>
  );

  if (!href) {
    return (
      <Button
        variant="outlined"
        small={size === "small"}
        large={size === "large"}
        className={className}
        disabled
        endIcon={endIcon}
      >
        {content}
      </Button>
    );
  }

  return (
    <AnchorButton
      variant="outlined"
      small={size === "small"}
      large={size === "large"}
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      endIcon={endIcon}
    >
      {content}
    </AnchorButton>
  );
}