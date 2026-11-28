import { useNavigate } from "@tanstack/react-router";
import { LogOut, Settings, LogOutIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useShortcut } from "@/lib/shortcuts/use-shortcut";
import { useAuth } from "@/components/providers/auth-provider/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Button,
  Menu,
  MenuDivider,
  MenuItem,
  PopoverNext,
} from "@blueprintjs/core";
import useSignOut from "@/hooks/mutations/use-sign-out";
import useGetConfig from "@/hooks/queries/config/use-get-config";
import { getInitials } from "@/lib/get-initials";
import { toast } from "@/lib/toast";
import useProjectStore from "@/store/project";

export function UserAvatar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: config } = useGetConfig();
  const { mutateAsync: signOut, isPending } = useSignOut(
    config?.customOAuthLogoutUrl,
  );
  const { setProject } = useProjectStore();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      setProject(undefined);
      toast.success(t("navigation:userMenu.signedOutSuccess"), {
        icon: LogOutIcon,
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("navigation:userMenu.signOutFailed"),
      );
    }
  };

  useShortcut("logOut", () => void handleSignOut(), { enabled: Boolean(user) });

  if (!user) {
    return null;
  }

  const handleSettings = () => {
    navigate({ to: "/dashboard/settings/account/information" });
  };

  const initials = getInitials(user.name || user.email, "UN");

  const menu = (
    <Menu className="w-52">
      <div className="px-2.5 py-2">
        <div className="flex items-center gap-2 text-left text-sm">
          <Avatar className="h-7 w-7 rounded-full">
            <AvatarImage src={user.image ?? ""} alt={user.name || ""} />
            <AvatarFallback className="rounded-full border border-border/30">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {user.name || t("navigation:userMenu.unnamedUser")}
            </span>
            {user.email && (
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            )}
          </div>
        </div>
      </div>

      <MenuDivider />

      <MenuItem
        icon={<Settings className="size-3.5" />}
        text={t("navigation:userMenu.settings")}
        onClick={handleSettings}
      />

      <MenuDivider />

      <MenuItem
        icon={<LogOut className="size-3.5" />}
        text={
          isPending
            ? t("navigation:userMenu.signingOut")
            : t("navigation:userMenu.logOut")
        }
        onClick={handleSignOut}
        disabled={isPending}
      />
    </Menu>
  );

  return (
    <PopoverNext content={menu} placement="bottom-start">
      <Button
        minimal
        small
        className="h-8 w-8 rounded-full p-0 hover:bg-sidebar-accent/70"
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={user.image ?? ""} alt={user.name || ""} />
          <AvatarFallback className="text-xs font-medium border border-border/30">
            {initials}
          </AvatarFallback>
        </Avatar>
      </Button>
    </PopoverNext>
  );
}