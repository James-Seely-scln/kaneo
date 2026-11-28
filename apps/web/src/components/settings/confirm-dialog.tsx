import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button, Dialog, DialogBody, DialogFooter } from "@blueprintjs/core";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: ReactNode;
  pendingLabel?: ReactNode;
  pending?: boolean;
  destructive?: boolean;
  onConfirm: () => void;
  children?: ReactNode;
  confirmDisabled?: boolean;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  pending = false,
  destructive = true,
  onConfirm,
  children,
  confirmDisabled = false,
}: ConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={title}
    >
      <DialogBody>
        {description && (
          <div>{description}</div>
        )}
        {children ? (
          <div>{children}</div>
        ) : null}
      </DialogBody>
      <DialogFooter actions={
        <>
          <Button
            type="button"
            variant="outlined"
            size="small"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {t("common:actions.cancel")}
          </Button>
          <Button
            type="button"
            intent={destructive ? "danger" : "primary"}
            size="small"
            onClick={onConfirm}
            disabled={pending || confirmDisabled}
          >
            {pending && pendingLabel ? pendingLabel : confirmLabel}
          </Button>
        </>
      } />
    </Dialog>
  );
}