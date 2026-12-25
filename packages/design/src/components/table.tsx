import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

type TableProps = ComponentProps<"table"> & {
  /** "grid" is for raw data: column lines, row numbers and monospace values. */
  variant?: "list" | "grid";
};

/**
 * Straight in LayoutBody, rows reach the edges and the header stays in view.
 * In a TableFrame, it sits on the page like a card.
 */
export function Table({ variant = "list", className, ...props }: TableProps) {
  return (
    <table
      data-grid={variant === "grid" || undefined}
      className={twMerge(
        // Separate borders, because collapsed ones scroll away from a sticky header.
        "group/table w-full min-w-max border-separate border-spacing-0 text-left",
        "data-grid:w-max data-grid:font-mono data-grid:text-[13px]",
        className,
      )}
      {...props}
    />
  );
}

/** Detaches a table from the page edges. For overview pages with other content around it. */
export function TableFrame({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={twMerge(
        "overflow-x-auto rounded-lg border border-line-strong shadow-xs",
        "[&_th]:bg-sidebar",
        // Lines inside are lighter than the frame, which closes the outer edges.
        "[&_:is(th,td)]:border-r [&_:is(th,td)]:border-line-strong/60",
        "[&_:is(th,td):last-child]:border-r-0 [&_tbody_tr:last-child>*]:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

type RowProps = ComponentProps<"tr"> & { selected?: boolean };

export function TableRow({ selected, className, ...props }: RowProps) {
  return (
    <tr
      data-selected={selected || undefined}
      className={twMerge(
        "group/row hover:bg-text/3 data-selected:bg-selected",
        className,
      )}
      {...props}
    />
  );
}

/** Right-aligns the cell and gives digits equal width. */
type Numeric = { numeric?: boolean };

const cell = [
  "h-9 border-b border-line px-3 whitespace-nowrap not-group-data-grid/table:first:pl-4 not-group-data-grid/table:last:pr-4",
  "group-data-grid/table:h-8.5 group-data-grid/table:border-r",
].join(" ");
const number = "text-right tabular-nums";

export function TableHead({
  numeric,
  className,
  ...props
}: ComponentProps<"th"> & Numeric) {
  return (
    <th
      scope="col"
      className={twMerge(
        cell,
        "sticky top-0 z-1 bg-content text-xs font-medium text-text-muted",
        "group-data-grid/table:bg-sidebar group-data-grid/table:text-text",
        numeric && number,
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({
  numeric,
  className,
  ...props
}: ComponentProps<"td"> & Numeric) {
  return (
    <td className={twMerge(cell, numeric && number, className)} {...props} />
  );
}

/** The empty header above the row numbers. */
export function TableCorner() {
  return (
    <td className="sticky top-0 left-0 z-2 border-r border-b border-line bg-sidebar" />
  );
}

/** First cell of a grid row. Stays in view sideways, and selects the row when clicked. */
export function TableRowNumber({
  className,
  ...props
}: ComponentProps<"button">) {
  return (
    <th
      scope="row"
      className="sticky left-0 border-r border-b border-line bg-sidebar p-0 font-normal group-data-selected/row:bg-sidebar-selected"
    >
      <button
        type="button"
        className={twMerge(
          "block h-8.5 w-full min-w-12 px-3 text-right text-xs text-text-muted tabular-nums hover:text-text",
          "group-data-selected/row:text-text",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          className,
        )}
        {...props}
      />
    </th>
  );
}
