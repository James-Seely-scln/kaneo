import { useTranslation } from "react-i18next";
import { GithubIcon } from "@/components/icons/github-icon";
import { useLinkGithubAccount } from "@/components/project/github-integration/use-link-github-account";
import { Button } from "@blueprintjs/core";

export function GithubLinkAccountButton() {
  const { t } = useTranslation();
  const { link, linking } = useLinkGithubAccount();

  return (
    <Button
      type="button"
      variant="outlined"
      size="small"
      loading={linking}
      onClick={link}
    >
      <GithubIcon aria-hidden="true" />
      {t("settings:githubIntegration.linkGithub")}
    </Button>
  );
}
