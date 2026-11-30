import { Menu, MenuItem, PopoverNext } from "@blueprintjs/core";
import type { FilterSubject } from "./filter-subject";

export function FilterOperatorMenu({ subject }: { subject: FilterSubject }) {
  const isPositive = !subject.negated;

  return (
    <PopoverNext
      placement="bottom-start"
      content={
        <Menu className="min-w-36">
          <MenuItem
            active={isPositive}
            text={subject.operators.positive}
            onClick={() => subject.onNegate(false)}
          />
          <MenuItem
            active={subject.negated}
            text={subject.operators.negative}
            onClick={() => subject.onNegate(true)}
          />
        </Menu>
      }
      renderTarget={(props) => (
        <button
          {...props}
          type="button"
          className="h-full shrink-0 px-2 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:bg-accent data-popup-open:bg-accent"
        >
          {subject.negated
            ? subject.operators.negative
            : subject.operators.positive}
        </button>
      )}
    />
  );
}