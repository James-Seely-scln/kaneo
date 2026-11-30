import { useNavigate } from "@tanstack/react-router";
import {
  Menu,
  MenuDivider,
  MenuItem,
  PopoverNext,
} from "@blueprintjs/core";
import { ChevronDown } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import Search from "@/components/search";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { UserAvatar } from "@/components/user-avatar";
import useGetConfig from "@/hooks/queries/config/use-get-config";
import useActiveWorkspace from "@/hooks/queries/workspace/use-active-workspace";
import useGetWorkspaces from "@/hooks/queries/workspace/use-get-workspaces";
import { Kbd } from "@/components/ui/kbd";
import { getModifierKeyText } from "@/lib/shortcuts/platform";
import { useShortcut } from "@/lib/shortcuts/use-shortcut";
import { authClient } from "@/lib/auth-client";
import { hasInstanceAdminRole } from "@/lib/instance-admin";
import type { Workspace } from "@/types/workspace";
import CreateWorkspaceModal from "./shared/modals/create-workspace-modal";

export function WorkspaceSwitcher() {
  const { t } = useTranslation();
  const { data: workspace } = useActiveWorkspace();

  const { data: workspaces } = useGetWorkspaces();
  const { data: session } = authClient.useSession();
  const { data: config } = useGetConfig();
  const isAdmin = hasInstanceAdminRole(session?.user?.role);
  const canCreateWorkspace =
    isAdmin || (config !== undefined && !config.disableWorkspaceCreation);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isCreateWorkspaceModalOpen, setIsCreateWorkspaceModalOpen] =
    React.useState(false);
  const [isSwitching, setIsSwitching] = React.useState(false);

  const handleWorkspaceChange = React.useCallback(
    async (selectedWorkspace: Workspace) => {
      if (isSwitching) return;

      setIsSwitching(true);
      try {
        await authClient.organization.setActive({
          organizationId: selectedWorkspace.id,
        });

        setTimeout(() => {
          navigate({
            to: "/dashboard/workspace/$workspaceId",
            params: { workspaceId: selectedWorkspace.id },
          });
        }, 50);
      } catch (error) {
        console.error("Failed to switch workspace:", error);
      } finally {
        setTimeout(() => setIsSwitching(false), 100);
      }
    },
    [navigate, isSwitching],
  );

  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!workspaces || workspaces.length === 0) return;

      if (
        (event.metaKey || event.ctrlKey) &&
        event.key >= "1" &&
        event.key <= "9"
      ) {
        event.preventDefault();
        const index = Number.parseInt(event.key, 10) - 1;
        if (index < workspaces.length) {
          handleWorkspaceChange(workspaces[index]);
          setIsOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, workspaces, handleWorkspaceChange]);

  useShortcut("switchWorkspace", () => setIsOpen(true));

  if (!workspace) {
    return null;
  }

  return (
    <>
      <div className="flex items-center justify-between w-full gap-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <PopoverNext
              isOpen={isOpen}
              onInteraction={(nextOpen) => setIsOpen(nextOpen)}
              placement="bottom-start"
              matchTargetWidth
              content={
                <Menu className="text-sidebar-foreground">
                  <MenuDivider
                    title={t("navigation:workspaceSwitcher.workspaces")}
                  />

                  {workspaces?.map((ws: Workspace, index: number) => (
                    <MenuItem
                      key={ws.id}
                      onClick={() => {
                        if (!isSwitching && ws.id !== workspace.id) {
                          handleWorkspaceChange(ws);
                          setIsOpen(false);
                        }
                      }}
                      disabled={isSwitching || ws.id === workspace.id}
                      text={
                        isSwitching && ws.id === workspace?.id
                          ? t("navigation:workspaceSwitcher.switching")
                          : ws.name
                      }
                      labelElement={
                        <span className="flex items-center gap-0.5">
                          <Kbd tone="muted">{getModifierKeyText()}</Kbd>
                          <Kbd tone="muted">
                            {index > 8 ? "0" : index + 1}
                          </Kbd>
                        </span>
                      }
                    />
                  ))}

                  {canCreateWorkspace && (
                    <>
                      <MenuDivider />
                      <MenuItem
                        onClick={() => {
                          setIsCreateWorkspaceModalOpen(true);
                          setIsOpen(false);
                        }}
                        text={t(
                          "navigation:workspaceSwitcher.addWorkspace",
                        )}
                      />
                    </>
                  )}
                </Menu>
              }
              renderTarget={(props) => (
                <SidebarMenuButton
                  {...props}
                  className="group h-8 w-full rounded-md px-2 text-sidebar-foreground data-[active=true]:bg-sidebar-accent/50"
                  size="default"
                >
                  <div className="flex items-center min-w-0 w-full">
                    <span
                      className={`truncate text-sm font-medium text-foreground ${isSwitching ? "opacity-50" : ""}`}
                    >
                      {workspace.name}
                    </span>
                  </div>
                  {isSwitching ? (
                    <Spinner className="ml-1 size-3.5 text-foreground/70" />
                  ) : (
                    <ChevronDown
                      className="ml-1 size-3.5 text-foreground/70 opacity-90 group-hover:opacity-100 data-[state=open]:opacity-100 data-[state=open]:rotate-180 transition-[rotate,opacity] duration-200 ease-out"
                      data-state={isOpen ? "open" : "closed"}
                    />
                  )}
                </SidebarMenuButton>
              )}
            />
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="flex items-center gap-0.5">
          <Search />
          <div className="h-8 w-8 shrink-0">
            <UserAvatar />
          </div>
        </div>
      </div>

      <CreateWorkspaceModal
        open={isCreateWorkspaceModalOpen}
        onClose={() => setIsCreateWorkspaceModalOpen(false)}
      />
    </>
  );
}