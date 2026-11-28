import { Tag } from "@blueprintjs/core";
import { useInstanceRoleLabel } from "./use-instance-role-label";

type UserRoleBadgeProps = {
  role: string;
};

export function UserRoleBadge({ role }: UserRoleBadgeProps) {
  const roleLabel = useInstanceRoleLabel();

  return role === "user" ? (
    <Tag intent="primary" className="px-1.5 text-muted-foreground">
      {roleLabel(role)}
    </Tag>
  ) : (
    <Tag minimal className="max-w-full truncate px-1.5">
      {roleLabel(role)}
    </Tag>
  );
}
