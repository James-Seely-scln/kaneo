import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button, Dialog, DialogBody } from "@blueprintjs/core";

type RepositoryPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  search: ReactNode;
  footerStart?: ReactNode;
  confirmLabel: string;
  confirmDisabled: boolean;
  onConfirm: () => void;
  children: ReactNode;
};

export function RepositoryPickerDialog({
  open,
  onOpenChange,
  title,
  description,
  search,
  footerStart,
  confirmLabel,
  confirmDisabled,
  onConfirm,
  children,
}: RepositoryPickerDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={title}
      className="sm:max-w-xl"
    >
      <DialogBody className="min-h-64">
        <p className="mb-3 text-sm text-muted-foreground">{description}</p>
        <div className="pb-3">{search}</div>
        {children}
      </DialogBody>
      <div className="flex items-center justify-between border-border border-t px-4 py-3">
        <div className="text-xs text-muted-foreground">{footerStart}</div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outlined"
            onClick={() => onOpenChange(false)}
            text={t("common:actions.cancel")}
          />
          <Button
            type="button"
            intent="primary"
            disabled={confirmDisabled}
            onClick={onConfirm}
            text={confirmLabel}
          />
        </div>
      </div>
    </Dialog>
  );
}