import { ChevronsOutIcon, PlusIcon } from "@blueprintjs/icons/next";
import { useTranslation } from "react-i18next";
import { Button, Menu, MenuDivider, MenuItem, PopoverNext } from "@blueprintjs/core";
import useGetProjects from "@/hooks/queries/project/use-get-projects";

type ProjectCrumbSelectProps = {
  workspaceId: string;
  projectId: string;
  projectName?: string;
  onSelectProject: (projectId: string) => void;
  onAddProject: () => void;
};

export default function ProjectCrumbSelect({
  workspaceId,
  projectId,
  projectName,
  onSelectProject,
  onAddProject,
}: ProjectCrumbSelectProps) {
  const { t } = useTranslation();
  const { data: projects = [] } = useGetProjects({ workspaceId });

  const menu = (
    <Menu>
      <MenuDivider title={t("navigation:sidebar.projects")} />
      {(projects ?? []).length > 0 ? (
        (projects ?? []).map((project) => (
          <MenuItem
            key={project.id}
            text={project.name}
            disabled={project.id === projectId}
            onClick={() => onSelectProject(project.id)}
          />
        ))
      ) : (
        <MenuItem
          text={t("settings:projectSwitcher.noProjects")}
          disabled
        />
      )}
      <MenuDivider />
      <MenuItem
        icon={<PlusIcon />}
        text={t("navigation:projectList.addProject")}
        onClick={onAddProject}
      />
    </Menu>
  );

  return (
    <PopoverNext content={menu} placement="bottom-start">
      <Button
        variant="minimal"
        size="small"
        alignText="left"
        className="h-7 px-2 text-xs text-foreground"
        endIcon={<ChevronsOutIcon />}
        text={
          projectName || t("settings:projectSwitcher.selectProject")
        }
      />
    </PopoverNext>
  );
}