import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarPlusIcon } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  Icon,
  Label,
} from "@blueprintjs/core";
import { CalendarFeedLabelPicker } from "@/components/project/calendar-feeds/calendar-feed-label-picker";
import {
  type CalendarLabelOption,
  getCalendarLabelOptions,
} from "@/components/project/calendar-feeds/get-calendar-label-options";
import { calendarFeedsQueryKey } from "@/components/project/calendar-feeds/use-calendar-feeds";
import { createCalendarFeed } from "@/fetchers/calendar-feed";
import useGetLabelsByWorkspace from "@/hooks/queries/label/use-get-labels-by-workspace";
import { toast } from "@/lib/toast";

const MAX_FEED_LABELS = 100;

type NewCalendarFeedFormProps = {
  projectId: string;
  workspaceId: string;
  onClose: () => void;
};

export function NewCalendarFeedForm({
  projectId,
  workspaceId,
  onClose,
}: NewCalendarFeedFormProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const labelsQuery = useGetLabelsByWorkspace(workspaceId);
  const options = getCalendarLabelOptions(labelsQuery.data ?? []);
  const [selected, setSelected] = useState<CalendarLabelOption[]>([]);
  const pickerId = useId();
  const hintId = useId();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const create = useMutation({
    mutationFn: () =>
      createCalendarFeed(
        projectId,
        selected.map((label) => label.value),
        timeZone,
      ),
    onSuccess: async () => {
      setSelected([]);
      await queryClient.invalidateQueries({
        queryKey: ["labels", workspaceId],
      });
      await queryClient.invalidateQueries({
        queryKey: calendarFeedsQueryKey(projectId),
      });
      toast.success(t("settings:calendarFeeds.created"), {
        icon: CalendarPlusIcon,
      });
      onClose();
    },
    onError: () => toast.error(t("settings:calendarFeeds.createError")),
  });

  const createDisabled =
    selected.length > MAX_FEED_LABELS ||
    create.isPending ||
    (selected.length > 0 && labelsQuery.isError);

  return (
    <Dialog
      isOpen
      onClose={onClose}
      title={t("settings:calendarFeeds.dialogTitle")}
    >
      <DialogBody>
        <p className="mb-3 text-sm text-muted-foreground">
          {t("settings:calendarFeeds.dialogDescription")}
        </p>
        <div className="space-y-2">
          <Label htmlFor={pickerId}>
            {t("settings:calendarFeeds.labels")}
          </Label>
          <CalendarFeedLabelPicker
            id={pickerId}
            describedBy={hintId}
            options={options}
            value={selected}
            onValueChange={setSelected}
            disabled={
              create.isPending || labelsQuery.isLoading || labelsQuery.isError
            }
          />
          {labelsQuery.isError ? (
            <p role="alert" className="text-destructive-foreground text-xs">
              {t("settings:calendarFeeds.loadError")}
            </p>
          ) : null}
          <p id={hintId} className="text-muted-foreground text-xs">
            {t("settings:calendarFeeds.labelsHint")}
          </p>
        </div>
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-border px-3.5 py-3 text-muted-foreground text-xs">
          <Icon icon="lock" size={14} className="mt-px shrink-0" aria-hidden />
          <span>{t("settings:calendarFeeds.accessHint")}</span>
        </div>
      </DialogBody>
      <DialogFooter
        actions={
          <>
            <Button
              type="button"
              variant="outlined"
              onClick={onClose}
              text={t("common:actions.cancel")}
            />
            <Button
              type="button"
              intent="primary"
              disabled={createDisabled}
              onClick={() => create.mutate()}
              text={t(
                create.isPending
                  ? "settings:calendarFeeds.creating"
                  : "settings:calendarFeeds.create",
              )}
            />
          </>
        }
      />
    </Dialog>
  );
}