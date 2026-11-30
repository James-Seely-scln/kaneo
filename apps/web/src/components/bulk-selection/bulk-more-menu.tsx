import {
  Menu,
  MenuDivider,
  MenuItem,
  PopoverNext,
} from "@blueprintjs/core";
import { Archive, MoreHorizontal, Search, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { barButtonClass } from "./bar-button-class";

type BulkMoreMenuProps = {
  onSearch: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
};

export function BulkMoreMenu({
  onSearch,
  onArchive,
  onDelete,
}: BulkMoreMenuProps) {
  const { t } = useTranslation();

  return (
    <PopoverNext
      placement="top-end"
      content={
        <Menu className="min-w-52">
          <MenuItem
            icon={<Search />}
            text={t("tasks:bulk.searchActions")}
            onClick={onSearch}
          />
          {onArchive && (
            <>
              <MenuDivider />
              <MenuItem
                icon={<Archive />}
                text={t("tasks:bulk.archive")}
                onClick={onArchive}
              />
            </>
          )}
          {onDelete && (
            <>
              <MenuDivider />
              <MenuItem
                icon={<Trash2 />}
                intent="danger"
                text={t("tasks:bulk.delete")}
                onClick={onDelete}
              />
            </>
          )}
        </Menu>
      }
      renderTarget={(props) => (
        <button
          {...props}
          type="button"
          aria-label={t("tasks:bulk.moreActions")}
          className={`${barButtonClass} w-7 justify-center px-0`}
        >
          <MoreHorizontal />
        </button>
      )}
    />
  );
}