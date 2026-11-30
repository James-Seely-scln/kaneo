import { Alert } from "@blueprintjs/core";
import { useTranslation } from "react-i18next";
import type { ActiveSession } from "@/fetchers/user/session-types";
import { getSessionDeviceLabel } from "./get-session-device-label";

type RevokeSessionDialogProps = {
  session: ActiveSession | null;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function RevokeSessionDialog({
  session,
  pending,
  onConfirm,
  onClose,
}: RevokeSessionDialogProps) {
  const { t } = useTranslation();
  const device = session ? getSessionDeviceLabel(session, t) : "";

  return (
    <Alert
      isOpen={session !== null}
      onClose={() => {
        if (!pending) onClose();
      }}
      onCancel={() => {
        if (!pending) onClose();
      }}
      onConfirm={() => {
        if (!pending) onConfirm();
      }}
      intent="danger"
      loading={pending}
      cancelButtonText={t("common:actions.cancel")}
      confirmButtonText={t("settings:sessions.revoke")}
    >
      <h5>{t("settings:sessions.revokeConfirmTitle", { device })}</h5>
      <p>{t("settings:sessions.revokeConfirmDescription")}</p>
    </Alert>
  );
}