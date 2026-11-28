import { EllipsisIcon } from "lucide-react";
import { type ElementType, Fragment } from "react";
import { Button } from "@blueprintjs/core";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";

export type RowAction = {
  id: string;
  label: string;
  icon: ElementType;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
};

type RowActionsMenuProps = {
  label: string;
  actions: RowAction[];
};

export function RowActionsMenu({ label, actions }: RowActionsMenuProps) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            type="button"
            variant="minimal"
            size="small"
            aria-label={label}
            icon={<EllipsisIcon aria-hidden="true" />}
            className="text-muted-foreground"
          />
        }
      />
      <MenuPopup align="end">
        {actions.map((action, index) => {
          const Icon = action.icon;
          const startsDestructive =
            action.destructive && index > 0 && !actions[index - 1]?.destructive;

          return (
            <Fragment key={action.id}>
              {startsDestructive ? <MenuSeparator /> : null}
              <MenuItem
                closeOnClick
                disabled={action.disabled}
                variant={action.destructive ? "destructive" : undefined}
                onClick={action.onSelect}
              >
                <Icon aria-hidden="true" />
                {action.label}
              </MenuItem>
            </Fragment>
          );
        })}
      </MenuPopup>
    </Menu>
  );
}
