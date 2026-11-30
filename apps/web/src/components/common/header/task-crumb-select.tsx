import { ChevronsOutIcon } from "@blueprintjs/icons/next";
import { useTranslation } from "react-i18next";
import {
  Button,
  Menu,
  MenuDivider,
  MenuItem,
  PopoverNext,
} from "@blueprintjs/core";
import { useGetTasks } from "@/hooks/queries/task/use-get-tasks";

type TaskCrumbSelectProps = {
  projectId: string;
  taskId: string;
  taskLabel?: string;
  onSelectTask: (taskId: string) => void;
};

export default function TaskCrumbSelect({
  projectId,
  taskId,
  taskLabel,
  onSelectTask,
}: TaskCrumbSelectProps) {
  const { t } = useTranslation();
  const { data: project } = useGetTasks(projectId, {
    refetchOnMount: false,
  });
  const tasks = [
    ...(project?.columns?.flatMap((column) => column.tasks) ?? []),
    ...(project?.plannedTasks ?? []),
    ...(project?.archivedTasks ?? []),
  ];

  return (
    <PopoverNext
      placement="bottom-start"
      content={
        <Menu className="w-80">
          <MenuDivider
            title={t("navigation:search.groups.task")}
          />

          {tasks.length > 0 ? (
            tasks.map((task) => (
              <MenuItem
                key={task.id}
                disabled={task.id === taskId}
                onClick={() => onSelectTask(task.id)}
                text={
                  task.number != null
                    ? `#${task.number} ${task.title}`
                    : task.title
                }
              />
            ))
          ) : (
            <MenuItem
              disabled
              text={t("tasks:listView.noTasks")}
            />
          )}
        </Menu>
      }
      renderTarget={(props) => (
        <Button
          {...props}
          variant="minimal"
          size="small"
          endIcon={<ChevronsOutIcon />}
          className="h-7 max-w-56 justify-between gap-1.5 px-2 text-xs text-foreground"
        >
          <span className="truncate text-left">
            {taskLabel || t("tasks:common.selectTask")}
          </span>
        </Button>
      )}
    />
  );
}