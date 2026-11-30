import { Button, MenuItem } from "@blueprintjs/core";
import { Select, type ItemRendererProps } from "@blueprintjs/select";
import { useTranslation } from "react-i18next";
import {
  getRoleFilterOptions,
  hasUserFilters,
  NO_USER_FILTERS,
  USER_FILTER_OPTIONS,
  type UserFilterValues,
} from "./user-filters";

type UserDirectoryFiltersProps = {
  values: UserFilterValues;
  roles: readonly { name: string }[];
  onChange: (values: UserFilterValues) => void;
};

type FilterOptionBase = { label?: string; labelKey?: string };
type StatusOption = FilterOptionBase & {
  value: NonNullable<UserFilterValues["status"]>;
};
type RoleOption = FilterOptionBase & {
  value: NonNullable<UserFilterValues["role"]>;
};
type EmailOption = FilterOptionBase & {
  value: NonNullable<UserFilterValues["emailVerified"]>;
};

export function UserDirectoryFilters({
  values,
  roles,
  onChange,
}: UserDirectoryFiltersProps) {
  const { t } = useTranslation();

  const getLabel = (option: FilterOptionBase & { value: string }) =>
    option.label ?? (option.labelKey ? t(option.labelKey) : option.value);

  const renderOption = <T extends { value: string } & FilterOptionBase>(
    item: T,
    { handleClick, modifiers }: ItemRendererProps,
  ) => (
    <MenuItem
      key={item.value}
      text={getLabel(item)}
      onClick={handleClick}
      active={modifiers.active}
    />
  );

  const statusOptions = [...USER_FILTER_OPTIONS.status] as StatusOption[];
  const roleOptions = [...getRoleFilterOptions(roles)] as RoleOption[];
  const emailOptions = [
    ...USER_FILTER_OPTIONS.emailVerified,
  ] as EmailOption[];

  const statusMatch = statusOptions.find((o) => o.value === values.status);
  const roleMatch = roleOptions.find((o) => o.value === values.role);
  const emailMatch = emailOptions.find(
    (o) => o.value === values.emailVerified,
  );

  return (
    <div
      role="group"
      aria-label={t("settings:adminUsers.filters.label")}
      className="flex flex-col gap-2 sm:flex-row sm:items-center"
    >
      <Select<StatusOption>
        items={statusOptions}
        itemRenderer={renderOption}
        filterable={false}
        popoverProps={{ minimal: true, matchTargetWidth: true }}
        onItemSelect={(item) =>
          onChange({ ...values, status: item.value })
        }
      >
        <Button
          text={
            statusMatch
              ? getLabel(statusMatch)
              : t("settings:adminUsers.filters.status")
          }
          endIcon="double-caret-vertical"
          size="small"
        />
      </Select>
      <Select<RoleOption>
        items={roleOptions}
        itemRenderer={renderOption}
        filterable={false}
        popoverProps={{ minimal: true, matchTargetWidth: true }}
        onItemSelect={(item) =>
          onChange({ ...values, role: item.value })
        }
      >
        <Button
          text={
            roleMatch
              ? getLabel(roleMatch)
              : t("settings:adminUsers.filters.role")
          }
          endIcon="double-caret-vertical"
          size="small"
        />
      </Select>
      <Select<EmailOption>
        items={emailOptions}
        itemRenderer={renderOption}
        filterable={false}
        popoverProps={{ minimal: true, matchTargetWidth: true }}
        onItemSelect={(item) =>
          onChange({ ...values, emailVerified: item.value })
        }
      >
        <Button
          text={
            emailMatch
              ? getLabel(emailMatch)
              : t("settings:adminUsers.filters.email")
          }
          endIcon="double-caret-vertical"
          size="small"
        />
      </Select>
      {hasUserFilters(values) ? (
        <Button
          type="button"
          variant="minimal"
          size="small"
          className="text-muted-foreground"
          onClick={() => onChange(NO_USER_FILTERS)}
        >
          {t("settings:adminUsers.filters.clear")}
        </Button>
      ) : null}
    </div>
  );
}