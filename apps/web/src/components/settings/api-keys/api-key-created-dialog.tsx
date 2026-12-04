import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
} from "@blueprintjs/core";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { toast } from "@/lib/toast";

type ApiKeyCreatedDialogProps = {
  apiKey: string;
  open: boolean;
  onClose: () => void;
};

export function ApiKeyCreatedDialog({
  apiKey,
  open,
  onClose,
}: ApiKeyCreatedDialogProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (await copyToClipboard(apiKey)) {
      setCopied(true);
      return;
    }
    toast.error(t("settings:apiKey.createdModal.copyError"));
  };

  const description = t("settings:apiKey.createdModal.description");

  return (
    <Dialog
      isOpen={open}
      onClose={onClose}
      title={t("settings:apiKey.createdModal.title")}
      className="sm:max-w-md"
    >
      <DialogBody>
        <p className="text-sm text-muted-foreground">{description}</p>
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-input bg-muted/40 py-1.5 ps-3 pe-1.5">
          <code className="min-w-0 flex-1 select-all truncate font-mono text-xs">
            {apiKey}
          </code>
          <Button
            type="button"
            intent="primary"
            small
            icon={copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
            text={
              copied
                ? t("settings:apiKey.createdModal.copied")
                : t("settings:apiKey.createdModal.copy")
            }
            onClick={handleCopy}
          />
        </div>
      </DialogBody>
      <DialogFooter
        actions={
          <Button
            type="button"
            onClick={onClose}
            disabled={!copied}
            text={t("settings:apiKey.createdModal.done")}
          />
        }
      />
    </Dialog>
  );
}