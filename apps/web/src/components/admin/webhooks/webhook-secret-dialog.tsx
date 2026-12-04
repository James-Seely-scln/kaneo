import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  InputGroup,
} from "@blueprintjs/core";

export function WebhookSecretDialog({
  secret,
  onClose,
}: {
  secret: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog
      isOpen
      onClose={onClose}
      title={t("settings:adminWebhooks.secretTitle")}
    >
      <DialogBody>
        <InputGroup
          aria-label={t("settings:adminWebhooks.signingSecret")}
          readOnly
          value={secret}
          className="font-mono text-xs"
          onFocus={(e) => e.target.select()}
        />
      </DialogBody>
      <DialogFooter
        actions={
          <Button
            type="button"
            onClick={onClose}
            text={t("common:actions.close")}
          />
        }
      />
    </Dialog>
  );
}