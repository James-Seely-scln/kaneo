import { type ElementType, Fragment } from "react";
import { Menu, MenuDivider, MenuItem, Button, PopoverNext } from "@blueprintjs/core";
import { DotsThreeIcon } from "@blueprintjs/icons/next";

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
    <PopoverNext content={
      <Menu>
        {actions.map((action, index) => {
          const Icon = action.icon;
          const startsDestructive =
            action.destructive && index > 0 && !actions[index - 1]?.destructive;

          return (
            <Fragment key={action.id}>
              {startsDestructive ? <MenuDivider /> : null}
              <MenuItem
                disabled={action.disabled}
                intent={action.destructive ? "danger" : undefined}
                text={action.label}
                onClick={action.onSelect}
                icon={<Icon aria-hidden="true" />}
              >
              </MenuItem>
            </Fragment>
          );
        })}
      </Menu>
    } placement="bottom">
      <Button variant="minimal" icon={<DotsThreeIcon />} />
    </PopoverNext>
  );
}
