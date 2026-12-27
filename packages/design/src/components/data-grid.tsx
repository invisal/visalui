import { Select as BaseSelect } from "@base-ui/react/select";
import { Checkmark16Regular, ChevronDown16Regular } from "@fluentui/react-icons";
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { twMerge } from "tailwind-merge";
import { popup, popupItem } from "./popup-style";
import * as ContextMenu from "./context-menu";
import type { SelectOption } from "./select";

export type DataGridColumn<Row, Meta = unknown> = {
  /** Widths are remembered by it, so keep it the same while the column exists. */
  id: string;
  header: ReactNode;
  /** The width to start with. After that the grid keeps it. Default 160. */
  width?: number;
  /** Default 48. */
  minWidth?: number;
  /** Right-aligns the cells and gives digits equal width. */
  numeric?: boolean;
  /** Stays in view sideways. Pinned columns are always rendered, so keep them few. */
  pin?: "left" | "right";
  /** Default true. */
  resizable?: boolean;
  /** Anything about the column, such as its type. The grid never reads it. */
  meta?: Meta;

  /** The value as it is stored. Editors, copy and paste work with it. */
  value: (row: Row) => unknown;
  /** The value as text, for copy and for cells without a renderer. Never gets null. */
  format?: (value: unknown) => string;
  /** Text back to a value, for paste and typing. Throw to refuse the text. */
  parse?: (text: string) => unknown;

  /** For this column only. Return undefined to fall back to the grid's renderCell. */
  render?: (cell: DataGridCell<Row, Meta>) => ReactNode | undefined;
  /** For this column only. Return undefined to fall back to the grid's editCell. */
  editor?: (props: DataGridEditorProps<Row, Meta>) => ReactNode | undefined;
};

export type DataGridCell<Row, Meta = unknown> = {
  value: unknown;
  row: Row;
  rowIndex: number;
  column: DataGridColumn<Row, Meta>;
};

/** Where the active cell goes after a change. */
export type DataGridMove = "up" | "down" | "left" | "right";

export type DataGridEditorProps<Row, Meta = unknown> = DataGridCell<Row, Meta> & {
  /** What was typed to open the editor. Start from it and not from the value. */
  initialText?: string;
  /** Closes the editor, and reports the value if it is a different one. */
  commit: (value: unknown, move?: DataGridMove) => void;
  cancel: () => void;
};

export type DataGridTone = "added" | "removed" | "changed";

/** Inclusive, and counted as the grid shows them: pinned left, the rest, pinned right. */
export type DataGridRange = {
  startRow: number;
  endRow: number;
  /** Left out when whole rows are selected, so it stays right when columns change. */
  startColumn?: number;
  endColumn?: number;
};

export type DataGridSelection = {
  /** The cell that keys and editing go to. */
  active: { row: number; column: number } | null;
  ranges: DataGridRange[];
};

export type DataGridChange<Row, Meta = unknown> = {
  rowKey: string | number;
  rowIndex: number;
  row: Row;
  column: DataGridColumn<Row, Meta>;
  value: unknown;
};

export type DataGridMenuTarget<Row, Meta = unknown> = {
  row: Row;
  rowIndex: number;
  /** Null on a row number. */
  column: DataGridColumn<Row, Meta> | null;
  value: unknown;
  selection: DataGridSelection;
  /** Copies the selected cells, as Ctrl+C does. */
  copy: () => void;
};

type DataGridProps<Row, Meta> = {
  rows: readonly Row[];
  /** Keep the same array between renders, or every cell renders again. */
  columns: readonly DataGridColumn<Row, Meta>[];
  /** Names a row in onCellsChange. Without it, that is the row's index. */
  getRowKey?: (row: Row, rowIndex: number) => string | number;
  /** In pixels. Every row has the same. Default 34. */
  rowHeight?: number;
  /** Numbers the rows. Pressing a number selects the whole row. */
  rowNumbers?: boolean;
  /** Added to the row numbers, for pages after the first. */
  rowNumberOffset?: number;

  /** Return undefined for the default: the text, cut short, or a muted "null". */
  renderCell?: (cell: DataGridCell<Row, Meta>) => ReactNode | undefined;
  /** Return undefined for the default, a text box. */
  editCell?: (props: DataGridEditorProps<Row, Meta>) => ReactNode | undefined;
  /** Nothing is editable without onCellsChange. */
  readOnly?:
    | boolean
    | ((row: Row, column: DataGridColumn<Row, Meta>, rowIndex: number) => boolean);
  rowTone?: (row: Row, rowIndex: number) => DataGridTone | undefined;
  cellTone?: (
    row: Row,
    column: DataGridColumn<Row, Meta>,
    rowIndex: number,
  ) => DataGridTone | undefined;

  /** Without it the grid keeps its own selection. */
  selection?: DataGridSelection;
  onSelectionChange?: (selection: DataGridSelection) => void;
  /** Goes at the end of each header, such as a Menu to pin or hide the column. */
  headerMenu?: (column: DataGridColumn<Row, Meta>) => ReactNode;
  /** Runs once, when the drag ends. */
  /**
   * The items of the menu that opens on a right click of a cell or a row number,
   * such as ContextMenu.Item. A right click outside the selection selects the cell first.
   */
  contextMenu?: (target: DataGridMenuTarget<Row, Meta>) => ReactNode;
  onColumnResize?: (id: string, width: number) => void;
  /** Every change at once: one for an edit, many for a paste or Delete. The grid does not change rows. */
  onCellsChange?: (changes: DataGridChange<Row, Meta>[]) => void;

  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const DEFAULT_WIDTH = 160;
const MIN_WIDTH = 48;
/** Rows come and go in blocks of this many, so most scroll events render nothing. */
const ROW_STEP = 4;
/** The room a scrollbar takes at its edge. The thumb in it is thinner. */
const BAR = 10;
const MIN_THUMB = 24;
const ROW_OVERSCAN = 6;
const COLUMN_OVERSCAN = 2;
/** A cell never puts more text than this in the page, however long the value is. */
const MAX_TEXT = 300;

const noSelection: DataGridSelection = { active: null, ranges: [] };

/** The rows selected as a whole, through the row numbers. Sorted. */
export function selectedRows(selection: DataGridSelection): number[] {
  const rows = new Set<number>();
  for (const range of selection.ranges) {
    if (range.startColumn !== undefined) continue;
    for (let row = range.startRow; row <= range.endRow; row++) rows.add(row);
  }
  return [...rows].sort((a, b) => a - b);
}

function toText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    try {
      return JSON.stringify(value) ?? String(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function formatValue(column: { format?: (value: unknown) => string }, value: unknown) {
  if (value === null || value === undefined) return "";
  return column.format ? column.format(value) : toText(value);
}

const nullCell = <span className="text-text-muted italic">null</span>;

type Order<Row, Meta> = {
  /** As shown: pinned left, the rest, pinned right. */
  columns: DataGridColumn<Row, Meta>[];
  left: number;
  center: number;
  right: number;
};

type Metrics = {
  widths: number[];
  /**
   * Where each column goes. Pinned left: from the left edge of the view. Pinned
   * right: from its right edge. The rest: from the left edge of the content.
   */
  positions: number[];
  /** Left edges of the unpinned columns in the content, and the end of the last. */
  edges: number[];
  gutter: number;
  leftWidth: number;
  rightWidth: number;
  total: number;
};

/** The unpinned column at x. */
function columnAt(edges: number[], x: number) {
  let low = 0;
  let high = edges.length - 2;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (edges[middle] <= x) low = middle;
    else high = middle - 1;
  }
  return Math.max(0, low);
}

// Widths and positions reach the cells as CSS variables, so resizing a column
// changes one style and renders no cell.
const leftStyles: CSSProperties[] = [];
const rightStyles: CSSProperties[] = [];
function cellStyle(index: number, right: boolean) {
  const cache = right ? rightStyles : leftStyles;
  return (cache[index] ??= {
    [right ? "right" : "left"]: `var(--dg-x${index})`,
    width: `var(--dg-w${index})`,
  });
}

// Scrolling far would otherwise remove every cell and make new ones. Keyed by its
// place in a pool, an element stays and only gets the text of another cell.
const slotKeys: string[] = [];
const slotKey = (slot: number) => (slotKeys[slot] ??= `\0${slot}`);

// The edge of the pinned columns casts a soft shadow while others are scrolled under
// it. Clipped above and below, or the shadows of the rows would add up where they meet.
const lastLeftEdge =
  " border-r-line-strong [clip-path:inset(0_-8px_0_0)] group-data-under-left/grid:shadow-[2px_0_3px_rgb(20_30_45/0.1)] dark:group-data-under-left/grid:shadow-[2px_0_4px_rgb(0_0_0/0.45)]";
const firstRightEdge =
  " ml-auto border-l border-l-line-strong [clip-path:inset(0_0_0_-8px)] group-data-under-right/grid:shadow-[-2px_0_3px_rgb(20_30_45/0.1)] dark:group-data-under-right/grid:shadow-[-2px_0_4px_rgb(0_0_0/0.45)]";

const tones: Record<DataGridTone, string> = {
  added: " bg-added",
  removed: " bg-removed",
  changed: " bg-changed",
};

const cellBase =
  "top-0 h-full overflow-hidden border-r border-b border-line px-3 leading-(--dg-rh) text-ellipsis whitespace-nowrap";
const rowBase = "absolute left-0 flex h-(--dg-rh) w-(--dg-total)";
const centerCell = `absolute ${cellBase}`;
// Above the selection of the columns that scroll under it.
const pinnedCell = `sticky z-2 shrink-0 ${cellBase}`;
const headBase =
  "top-0 flex h-full items-center gap-1 border-r border-b border-line bg-sidebar pr-1.5 pl-3 text-xs font-medium";

type RowProps<Row, Meta> = {
  row: Row;
  rowIndex: number;
  top: number;
  order: Order<Row, Meta>;
  /** The unpinned columns in view: from, and up to but not including. */
  columnStart: number;
  columnEnd: number;
  /** How many elements the unpinned cells are shared between. */
  columnPool: number;
  /** The row number, or null without them. */
  label: string | null;
  selected: boolean;
  /** -1 unless the active cell is in this row. */
  activeColumn: number;
  activeId: string;
  renderCell: DataGridProps<Row, Meta>["renderCell"];
  rowTone: DataGridProps<Row, Meta>["rowTone"];
  cellTone: DataGridProps<Row, Meta>["cellTone"];
};

function RowImpl<Row, Meta>({
  row,
  rowIndex,
  top,
  order,
  columnStart,
  columnEnd,
  columnPool,
  label,
  selected,
  activeColumn,
  activeId,
  renderCell,
  rowTone,
  cellTone,
}: RowProps<Row, Meta>) {
  const { columns, left, center } = order;
  const tone = rowTone?.(row, rowIndex);
  const firstRight = left + center;
  const cells: ReactNode[] = [];

  const add = (index: number) => {
    const column = columns[index];
    const value = column.value(row);
    let content: ReactNode | undefined;
    if (column.render || renderCell) {
      const cell = { value, row, rowIndex, column };
      content = column.render?.(cell);
      if (content === undefined) content = renderCell?.(cell);
      // The element is used again for other cells. What a renderer keeps in state is not.
      if (typeof content === "object" && content !== null) {
        content = <Fragment key={`${rowIndex}:${column.id}`}>{content}</Fragment>;
      }
    }
    if (content === undefined) {
      if (value === null || value === undefined) content = nullCell;
      else {
        const text = column.format ? column.format(value) : toText(value);
        content = text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text;
      }
    }
    const pinned = index < left || index >= firstRight;
    const ownTone = cellTone?.(row, column, rowIndex);
    let className = pinned ? pinnedCell : centerCell;
    // A pinned cell covers what scrolls under it, so it always has a solid color.
    if (ownTone) className += tones[ownTone];
    else if (pinned) className += tone ? tones[tone] : " bg-content";
    if (column.numeric) className += " text-right tabular-nums";
    if (index === left - 1) className += lastLeftEdge;
    if (index === firstRight) className += firstRightEdge;
    cells.push(
      <div
        key={pinned ? column.id : slotKey(index % columnPool)}
        role="gridcell"
        aria-colindex={index + 2}
        id={index === activeColumn ? activeId : undefined}
        className={className}
        style={cellStyle(index, index >= firstRight)}
      >
        {content}
      </div>,
    );
  };

  for (let index = 0; index < left; index++) add(index);
  for (let index = columnStart; index < columnEnd; index++) add(index);
  for (let index = firstRight; index < columns.length; index++) add(index);

  return (
    <div
      role="row"
      aria-rowindex={rowIndex + 2}
      aria-selected={selected || undefined}
      className={tone ? rowBase + tones[tone] : rowBase}
      style={{ top }}
    >
      {label !== null && (
        <div
          role="rowheader"
          className={
            "sticky left-0 z-2 h-full w-(--dg-gutter) shrink-0 border-r border-b border-line px-3 text-right text-xs leading-(--dg-rh) tabular-nums " +
            (selected ? "bg-sidebar-selected text-text" : "bg-sidebar text-text-muted")
          }
        >
          {label}
        </div>
      )}
      {cells}
    </div>
  );
}

const GridRow = memo(RowImpl) as typeof RowImpl;

type HeaderProps<Row, Meta> = {
  order: Order<Row, Meta>;
  columnStart: number;
  columnEnd: number;
  rowNumbers: boolean;
  headerMenu: DataGridProps<Row, Meta>["headerMenu"];
  onResizeStart: (index: number, event: ReactPointerEvent<HTMLElement>) => void;
};

function HeaderImpl<Row, Meta>({
  order,
  columnStart,
  columnEnd,
  rowNumbers,
  headerMenu,
  onResizeStart,
}: HeaderProps<Row, Meta>) {
  const { columns, left, center } = order;
  const firstRight = left + center;
  const cells: ReactNode[] = [];

  const add = (index: number) => {
    const column = columns[index];
    const pinned = index < left || index >= firstRight;
    const right = index >= firstRight;
    // Above the handles of the columns that scroll under it.
    let className = `${pinned ? "sticky z-2 shrink-0" : "absolute"} ${headBase}`;
    if (index === left - 1) className += lastLeftEdge;
    if (index === firstRight) className += firstRightEdge;
    cells.push(
      <div
        key={column.id}
        role="columnheader"
        aria-colindex={index + 2}
        className={className}
        style={cellStyle(index, right)}
      >
        <span className={column.numeric ? "min-w-0 flex-1 truncate text-right" : "min-w-0 flex-1 truncate"}>
          {column.header}
        </span>
        {headerMenu?.(column)}
        {column.resizable !== false && (
          <div
            aria-hidden
            // Wide to catch, across the line between two columns, but it only shows a thin
            // line. A column pinned right grows to the left, so its handle is on that side.
            className={`group/handle absolute top-0 z-1 h-full w-2 cursor-col-resize touch-none ${right ? "-left-1" : "-right-1"}`}
            onPointerDown={(event) => onResizeStart(index, event)}
          >
            <div className="mx-auto h-full w-0.5 group-hover/handle:bg-accent/60 group-active/handle:bg-accent" />
          </div>
        )}
      </div>,
    );
  };

  for (let index = 0; index < left; index++) add(index);
  for (let index = columnStart; index < columnEnd; index++) add(index);
  for (let index = firstRight; index < columns.length; index++) add(index);

  return (
    <div
      role="row"
      aria-rowindex={1}
      className="sticky top-0 z-4 flex h-(--dg-rh) w-(--dg-total)"
    >
      {rowNumbers && (
        <div className="sticky left-0 z-2 h-full w-(--dg-gutter) shrink-0 border-r border-b border-line bg-sidebar" />
      )}
      {cells}
    </div>
  );
}

const GridHeader = memo(HeaderImpl) as typeof HeaderImpl;

/** The editor for cells without one of their own. */
function TextEditor<Row, Meta>({
  value,
  column,
  initialText,
  commit,
  cancel,
}: DataGridEditorProps<Row, Meta>) {
  const initial = formatValue(column, value);
  const [text, setText] = useState(initialText ?? initial);
  const [invalid, setInvalid] = useState(false);
  const done = useRef(false);

  const finish = (move?: DataGridMove) => {
    if (done.current) return true;
    // Unchanged text keeps the value as it is, so null does not turn into "".
    let next = value;
    if (text !== initial) {
      next = text;
      if (column.parse) {
        try {
          next = column.parse(text);
        } catch {
          setInvalid(true);
          return false;
        }
      }
    }
    done.current = true;
    commit(next, move);
    return true;
  };
  const stop = () => {
    if (done.current) return;
    done.current = true;
    cancel();
  };

  return (
    <input
      ref={(input) => {
        if (!input || document.activeElement === input) return;
        input.focus({ preventScroll: true });
        if (initialText === undefined) input.select();
        else input.setSelectionRange(input.value.length, input.value.length);
      }}
      aria-label={typeof column.header === "string" ? column.header : column.id}
      aria-invalid={invalid || undefined}
      autoComplete="off"
      spellCheck={false}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        setInvalid(false);
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter") {
          event.preventDefault();
          finish(event.shiftKey ? "up" : "down");
        } else if (event.key === "Tab") {
          event.preventDefault();
          finish(event.shiftKey ? "left" : "right");
        } else if (event.key === "Escape") {
          event.stopPropagation();
          stop();
        }
      }}
      onBlur={() => {
        if (!finish()) stop();
      }}
      className={
        "block h-full w-full bg-content px-3 outline-none inset-ring-2 inset-ring-focus aria-invalid:inset-ring-danger-text" +
        (column.numeric ? " text-right tabular-nums" : "")
      }
    />
  );
}

type SelectEditorProps = {
  options: readonly (string | SelectOption)[];
  value: unknown;
  commit: (value: unknown) => void;
  cancel: () => void;
};

/** An editor for cells with a fixed set of values. Return it from editCell or a column's editor. */
export function DataGridSelectEditor({ options, value, commit, cancel }: SelectEditorProps) {
  const items = useMemo(
    () =>
      options.map((option) =>
        typeof option === "string" ? { value: option, label: option } : option,
      ),
    [options],
  );
  const done = useRef(false);
  return (
    <BaseSelect.Root
      items={items}
      defaultOpen
      defaultValue={typeof value === "string" ? value : null}
      onValueChange={(next) => {
        if (next === null || done.current) return;
        done.current = true;
        commit(next);
      }}
      onOpenChange={(open) => {
        // Later, so that choosing a value is seen first.
        if (!open) queueMicrotask(() => done.current || cancel());
      }}
    >
      <BaseSelect.Trigger className="flex h-full w-full min-w-0 items-center gap-2 bg-content pr-2 pl-3 text-left outline-none inset-ring-2 inset-ring-focus">
        <BaseSelect.Value className="min-w-0 flex-1 truncate" />
        <BaseSelect.Icon className="shrink-0 text-text-muted">
          <ChevronDown16Regular className="block" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-30 outline-none"
        >
          <BaseSelect.Popup
            className={twMerge(
              popup,
              "max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width) max-w-(--available-width) overflow-y-auto p-1",
            )}
          >
            <BaseSelect.List>
              {items.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={popupItem}
                >
                  <BaseSelect.ItemText className="min-w-0 flex-1 truncate">
                    {option.label}
                  </BaseSelect.ItemText>
                  <span className="grid size-4 shrink-0 place-items-center">
                    <BaseSelect.ItemIndicator className="grid">
                      <Checkmark16Regular />
                    </BaseSelect.ItemIndicator>
                  </span>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}

type Cell = { row: number; column: number };
type Editing = Cell & { initialText?: string };
type Hit = { row: number; column: number } | "corner" | null;

const box = (a: Cell, b: Cell): Required<DataGridRange> => ({
  startRow: Math.min(a.row, b.row),
  endRow: Math.max(a.row, b.row),
  startColumn: Math.min(a.column, b.column),
  endColumn: Math.max(a.column, b.column),
});

/** Drops what points outside the rows and columns there are now. */
function fit(selection: DataGridSelection, rowCount: number, columnCount: number) {
  let changed = false;
  const ranges: DataGridRange[] = [];
  for (const range of selection.ranges) {
    const whole = range.startColumn === undefined;
    if (range.startRow >= rowCount || (!whole && range.startColumn! >= columnCount)) {
      changed = true;
    } else if (
      range.endRow >= rowCount ||
      (!whole && (range.endColumn ?? range.startColumn!) >= columnCount)
    ) {
      changed = true;
      ranges.push({
        ...range,
        endRow: Math.min(range.endRow, rowCount - 1),
        ...(whole ? null : { endColumn: Math.min(range.endColumn!, columnCount - 1) }),
      });
    } else ranges.push(range);
  }
  const { active } = selection;
  const lost = active !== null && (active.row >= rowCount || active.column >= columnCount);
  if (!changed && !lost) return selection;
  return { active: lost ? null : active, ranges };
}

/** Text from a spreadsheet: rows on lines, cells between tabs. */
function quote(text: string) {
  return /[\t\n\r"]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * A grid for large tables of raw data. Only the cells in view are rendered, both
 * ways. It fills its parent, which decides the height. Cells are selected like in
 * a spreadsheet, and edited when onCellsChange is given.
 */
export function DataGrid<Row, Meta = unknown>({
  rows,
  columns,
  getRowKey,
  rowHeight = 34,
  rowNumbers = false,
  rowNumberOffset = 0,
  renderCell,
  editCell,
  readOnly,
  rowTone,
  cellTone,
  selection: controlled,
  onSelectionChange,
  headerMenu,
  contextMenu,
  onColumnResize,
  onCellsChange,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
}: DataGridProps<Row, Meta>) {
  const scroller = useRef<HTMLDivElement>(null);
  const activeId = `${useId()}-active`;
  const rowCount = rows.length;

  const order = useMemo<Order<Row, Meta>>(() => {
    const left = columns.filter((column) => column.pin === "left");
    const right = columns.filter((column) => column.pin === "right");
    const center = columns.filter((column) => !column.pin);
    return {
      columns: [...left, ...center, ...right],
      left: left.length,
      center: center.length,
      right: right.length,
    };
  }, [columns]);
  const columnCount = order.columns.length;
  const firstRight = order.left + order.center;

  // By column id, so a column that is hidden and shown again keeps its width.
  const [resized, setResized] = useState<Record<string, number>>({});
  const gutter = rowNumbers
    ? Math.max(48, String(rowNumberOffset + rowCount).length * 8 + 24)
    : 0;

  const metrics = useMemo<Metrics>(() => {
    const widths = order.columns.map(
      (column) => resized[column.id] ?? column.width ?? DEFAULT_WIDTH,
    );
    const positions: number[] = [];
    let x = gutter;
    for (let index = 0; index < order.left; index++) {
      positions[index] = x;
      x += widths[index];
    }
    const leftWidth = x - gutter;
    const edges = [x];
    for (let index = order.left; index < firstRight; index++) {
      positions[index] = x;
      x += widths[index];
      edges.push(x);
    }
    let fromRight = 0;
    for (let index = columnCount - 1; index >= firstRight; index--) {
      positions[index] = fromRight;
      fromRight += widths[index];
    }
    return {
      widths,
      positions,
      edges,
      gutter,
      leftWidth,
      rightWidth: fromRight,
      total: x + fromRight,
    };
  }, [order, resized, gutter, firstRight, columnCount]);

  const [own, setOwn] = useState(noSelection);
  const raw = controlled ?? own;
  const selection = useMemo(() => fit(raw, rowCount, columnCount), [raw, rowCount, columnCount]);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [view, setView] = useState({
    rowStart: 0,
    rowEnd: 0,
    rowPool: 1,
    columnStart: 0,
    columnEnd: 0,
    columnPool: 1,
  });

  // What event handlers need of the latest render.
  const latest = useRef({
    rows,
    order,
    metrics,
    selection,
    editing,
    rowHeight,
    controlled: controlled !== undefined,
    readOnly,
    getRowKey,
    onSelectionChange,
    onColumnResize,
    onCellsChange,
  });
  latest.current = {
    rows,
    order,
    metrics,
    selection,
    editing,
    rowHeight,
    controlled: controlled !== undefined,
    readOnly,
    getRowKey,
    onSelectionChange,
    onColumnResize,
    onCellsChange,
  };
  const size = useRef({ width: 0, height: 0 });
  const verticalThumb = useRef<HTMLDivElement>(null);
  const horizontalThumb = useRef<HTMLDivElement>(null);

  // The thumbs are moved by hand, as rendering for every scroll event would be slow.
  const updateBars = useCallback(() => {
    const element = scroller.current;
    if (!element) return;
    const { rows, metrics, rowHeight } = latest.current;
    const { width, height } = size.current;
    const place = (
      thumb: HTMLDivElement | null,
      axis: "X" | "Y",
      track: number,
      view: number,
      content: number,
      scroll: number,
    ) => {
      if (!thumb) return;
      if (content <= view || track < MIN_THUMB) {
        thumb.style.display = "none";
        return;
      }
      const length = Math.max(MIN_THUMB, (track * view) / content);
      const offset = (scroll / (content - view)) * (track - length);
      thumb.style.display = "";
      thumb.style[axis === "Y" ? "height" : "width"] = `${length}px`;
      thumb.style.transform = `translate${axis}(${Math.max(0, Math.min(offset, track - length))}px)`;
    };
    // For the shadow of the pinned columns.
    element.toggleAttribute("data-under-left", element.scrollLeft > 0);
    element.toggleAttribute("data-under-right", element.scrollLeft + width < metrics.total - 1);
    place(
      verticalThumb.current,
      "Y",
      height - rowHeight - BAR,
      height,
      (rows.length + 1) * rowHeight + BAR,
      element.scrollTop,
    );
    place(
      horizontalThumb.current,
      "X",
      width - metrics.gutter - metrics.leftWidth - metrics.rightWidth - BAR,
      width,
      metrics.total,
      element.scrollLeft,
    );
  }, []);

  const onThumbDown = (axis: "X" | "Y") => (event: ReactPointerEvent<HTMLDivElement>) => {
    const element = scroller.current;
    const track = event.currentTarget.parentElement;
    if (event.button !== 0 || !element || !track) return;
    event.preventDefault();
    const thumb = event.currentTarget;
    const vertical = axis === "Y";
    const start = vertical ? event.clientY : event.clientX;
    const startScroll = vertical ? element.scrollTop : element.scrollLeft;
    const room = vertical
      ? track.clientHeight - thumb.offsetHeight
      : track.clientWidth - thumb.offsetWidth;
    const range = vertical
      ? element.scrollHeight - element.clientHeight
      : element.scrollWidth - element.clientWidth;
    thumb.setPointerCapture(event.pointerId);
    const move = (event: PointerEvent) => {
      const moved = (vertical ? event.clientY : event.clientX) - start;
      const scroll = startScroll + (moved * range) / Math.max(1, room);
      if (vertical) element.scrollTop = scroll;
      else element.scrollLeft = scroll;
    };
    const end = () => {
      thumb.removeEventListener("pointermove", move);
      thumb.removeEventListener("pointerup", end);
      thumb.removeEventListener("pointercancel", end);
    };
    thumb.addEventListener("pointermove", move);
    thumb.addEventListener("pointerup", end);
    thumb.addEventListener("pointercancel", end);
  };

  const updateView = useCallback(() => {
    const element = scroller.current;
    if (!element) return;
    const { rows, order, metrics, rowHeight } = latest.current;
    const { width, height } = size.current;
    const first = Math.floor(element.scrollTop / rowHeight);
    const last = first + Math.ceil(Math.max(0, height - rowHeight) / rowHeight);
    const rowStart = Math.max(0, Math.floor((first - ROW_OVERSCAN) / ROW_STEP) * ROW_STEP);
    const rowEnd = Math.min(
      rows.length,
      Math.ceil((last + 1 + ROW_OVERSCAN) / ROW_STEP) * ROW_STEP,
    );
    let columnStart = order.left;
    let columnEnd = order.left;
    if (order.center > 0) {
      const from = element.scrollLeft + metrics.gutter + metrics.leftWidth;
      const to = element.scrollLeft + width - metrics.rightWidth;
      columnStart += Math.max(0, columnAt(metrics.edges, from) - COLUMN_OVERSCAN);
      columnEnd += Math.min(
        order.center,
        columnAt(metrics.edges, Math.max(from, to)) + 1 + COLUMN_OVERSCAN,
      );
    }
    // As many as can be in view at once, whatever the scroll position.
    const rowPool =
      (Math.ceil((last - first + 1 + 2 * ROW_OVERSCAN) / ROW_STEP) + 1) * ROW_STEP;
    setView((view) => {
      // Only grows, as every change of it makes the cells anew.
      const columnPool = Math.max(view.columnPool, columnEnd - columnStart);
      return view.rowStart === rowStart &&
        view.rowEnd === rowEnd &&
        view.rowPool === rowPool &&
        view.columnStart === columnStart &&
        view.columnEnd === columnEnd &&
        view.columnPool === columnPool
        ? view
        : { rowStart, rowEnd, rowPool, columnStart, columnEnd, columnPool };
    });
    updateBars();
  }, [updateBars]);

  useLayoutEffect(() => {
    const element = scroller.current!;
    const measure = () => {
      size.current = { width: element.clientWidth, height: element.clientHeight };
      updateView();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [updateView]);
  useLayoutEffect(updateView, [updateView, metrics, rowCount, rowHeight]);

  const setSelection = useCallback((next: DataGridSelection) => {
    const state = latest.current;
    state.selection = next;
    if (!state.controlled) setOwn(next);
    state.onSelectionChange?.(next);
  }, []);

  // Cell ranges count columns, so they mean something else once the columns change.
  const columnIds = order.columns.map((column) => column.id).join("\n");
  const lastColumnIds = useRef(columnIds);
  useEffect(() => {
    if (lastColumnIds.current === columnIds) return;
    lastColumnIds.current = columnIds;
    const { selection } = latest.current;
    const ranges = selection.ranges.filter((range) => range.startColumn === undefined);
    if (ranges.length === selection.ranges.length) return;
    setSelection({ active: selection.active && ranges.length ? selection.active : null, ranges });
    setEditing(null);
  }, [columnIds, setSelection]);

  const scrollToCell = useCallback((cell: Cell) => {
    const element = scroller.current;
    if (!element) return;
    const { order, metrics, rowHeight } = latest.current;
    const { width, height } = size.current;
    const top = cell.row * rowHeight;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (top + rowHeight > element.scrollTop + height - rowHeight - BAR)
      element.scrollTop = top + 2 * rowHeight - height + BAR;
    const index = cell.column - order.left;
    if (index < 0 || index >= order.center) return;
    const from = metrics.edges[index];
    const to = metrics.edges[index + 1];
    const fixed = metrics.gutter + metrics.leftWidth;
    if (from - fixed < element.scrollLeft) element.scrollLeft = from - fixed;
    else if (to > element.scrollLeft + width - metrics.rightWidth)
      element.scrollLeft = to - width + metrics.rightWidth;
  }, []);

  /** The cell under a point of the screen. With clamp, the nearest one. */
  const hitTest = useCallback((clientX: number, clientY: number, clamp: boolean): Hit => {
    const element = scroller.current;
    const { rows, order, metrics, rowHeight } = latest.current;
    if (!element || rows.length === 0 || order.columns.length === 0) return null;
    const bounds = element.getBoundingClientRect();
    const { width, height } = size.current;
    let x = clientX - bounds.left;
    let y = clientY - bounds.top;
    if (clamp) {
      x = Math.min(Math.max(x, metrics.gutter), width - 1);
      y = Math.min(Math.max(y, rowHeight), height - 1);
    } else {
      // Outside is the scrollbars.
      if (x < 0 || y < 0 || x >= width || y >= height) return null;
      if (y < rowHeight) return x < metrics.gutter ? "corner" : null;
    }
    let row = Math.floor((y - rowHeight + element.scrollTop) / rowHeight);
    if (row >= rows.length) {
      if (!clamp) return null;
      row = rows.length - 1;
    }
    if (x < metrics.gutter) return { row, column: -1 };
    const firstRight = order.left + order.center;
    if (x < metrics.gutter + metrics.leftWidth) {
      let column = 0;
      while (column < order.left - 1 && x >= metrics.positions[column + 1]) column++;
      return { row, column };
    }
    const rightStart = Math.min(metrics.total - element.scrollLeft, width) - metrics.rightWidth;
    if (order.right > 0 && x >= rightStart) {
      let column = firstRight;
      let end = rightStart + metrics.widths[column];
      while (column < order.columns.length - 1 && x >= end) end += metrics.widths[++column];
      if (x >= end && !clamp) return null;
      return { row, column };
    }
    if (order.center === 0) return clamp ? { row, column: Math.max(0, order.left - 1) } : null;
    const inContent = x + element.scrollLeft;
    if (inContent >= metrics.edges[order.center] && !clamp) return null;
    return { row, column: order.left + columnAt(metrics.edges, inContent) };
  }, []);

  type Mode = "replace" | "extend" | "add";

  const selectCell = useCallback(
    (cell: Cell, mode: Mode) => {
      const { active, ranges } = latest.current.selection;
      const single = box(cell, cell);
      if (mode === "extend" && active) {
        setSelection({ active, ranges: [...ranges.slice(0, -1), box(active, cell)] });
      } else if (mode === "add") {
        setSelection({ active: cell, ranges: [...ranges, single] });
      } else setSelection({ active: cell, ranges: [single] });
    },
    [setSelection],
  );

  /** False when it took the row out of the selection. */
  const selectRow = useCallback(
    (row: number, mode: Mode) => {
      const { active, ranges } = latest.current.selection;
      const column = active?.column ?? 0;
      if (mode === "extend" && active) {
        const range = {
          startRow: Math.min(active.row, row),
          endRow: Math.max(active.row, row),
        };
        setSelection({ active, ranges: [...ranges.slice(0, -1), range] });
      } else if (mode === "add") {
        const same = (range: DataGridRange) =>
          range.startColumn === undefined && range.startRow === row && range.endRow === row;
        if (ranges.some(same)) {
          setSelection({ active, ranges: ranges.filter((range) => !same(range)) });
          return false;
        }
        setSelection({
          active: { row, column },
          ranges: [...ranges, { startRow: row, endRow: row }],
        });
      } else {
        setSelection({ active: { row, column }, ranges: [{ startRow: row, endRow: row }] });
      }
      return true;
    },
    [setSelection],
  );

  const isReadOnly = (row: number, column: number) => {
    const { rows, order, readOnly, onCellsChange } = latest.current;
    if (!onCellsChange || readOnly === true) return true;
    return typeof readOnly === "function" && readOnly(rows[row], order.columns[column], row);
  };

  const change = (row: number, column: number, value: unknown): DataGridChange<Row, Meta> => {
    const { rows, order, getRowKey } = latest.current;
    return {
      rowKey: getRowKey ? getRowKey(rows[row], row) : row,
      rowIndex: row,
      row: rows[row],
      column: order.columns[column],
      value,
    };
  };

  const startEditing = (cell: Cell, initialText?: string) => {
    if (cell.row >= latest.current.rows.length || isReadOnly(cell.row, cell.column)) return;
    scrollToCell(cell);
    setEditing({ ...cell, initialText });
  };

  const step = (from: Cell, move: DataGridMove): Cell => ({
    row: Math.min(
      Math.max(from.row + (move === "down" ? 1 : move === "up" ? -1 : 0), 0),
      latest.current.rows.length - 1,
    ),
    column: Math.min(
      Math.max(from.column + (move === "right" ? 1 : move === "left" ? -1 : 0), 0),
      latest.current.order.columns.length - 1,
    ),
  });

  const stopEditing = (move?: DataGridMove) => {
    const cell = latest.current.editing;
    latest.current.editing = null;
    setEditing(null);
    scroller.current?.focus({ preventScroll: true });
    if (cell && move) {
      const next = step(cell, move);
      selectCell(next, "replace");
      scrollToCell(next);
    }
  };

  const commit = (value: unknown, move?: DataGridMove) => {
    const { editing, rows, order, onCellsChange } = latest.current;
    if (!editing) return;
    const old = order.columns[editing.column].value(rows[editing.row]);
    if (!Object.is(old, value)) {
      onCellsChange?.([change(editing.row, editing.column, value)]);
    }
    stopEditing(move);
  };

  /** The range that keys and the clipboard work on, as rows and columns. */
  const currentRange = (): Required<DataGridRange> | null => {
    const { selection, order } = latest.current;
    const range = selection.ranges.at(-1);
    if (range) {
      return {
        startRow: range.startRow,
        endRow: range.endRow,
        startColumn: range.startColumn ?? 0,
        endColumn: range.endColumn ?? order.columns.length - 1,
      };
    }
    return selection.active && box(selection.active, selection.active);
  };

  const copyText = () => {
    const range = currentRange();
    if (!range) return null;
    const { rows, order } = latest.current;
    const lines: string[] = [];
    for (let row = range.startRow; row <= range.endRow; row++) {
      const cells: string[] = [];
      for (let index = range.startColumn; index <= range.endColumn; index++) {
        const column = order.columns[index];
        cells.push(
          quote(formatValue(column, column.value(rows[row]))),
        );
      }
      lines.push(cells.join("\t"));
    }
    return lines.join("\n");
  };

  const clearSelected = () => {
    const { selection, rows, order, onCellsChange } = latest.current;
    const ranges = selection.ranges.length ? selection.ranges : [];
    const seen = new Set<string>();
    const changes: DataGridChange<Row, Meta>[] = [];
    for (const range of ranges) {
      const start = range.startColumn ?? 0;
      const end = range.endColumn ?? order.columns.length - 1;
      for (let row = range.startRow; row <= range.endRow; row++) {
        for (let column = start; column <= end; column++) {
          const key = `${row}:${column}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const value = order.columns[column].value(rows[row]);
          if (value === null || value === undefined || isReadOnly(row, column)) continue;
          changes.push(change(row, column, null));
        }
      }
    }
    if (changes.length) onCellsChange?.(changes);
  };

  const paste = (text: string) => {
    const { rows, order, onCellsChange } = latest.current;
    const range = currentRange();
    if (!range || !onCellsChange) return;
    const lines = text.replace(/\r?\n$/, "").split(/\r?\n/).map((line) => line.split("\t"));
    // One value fills the whole selection. Anything more starts at its corner.
    const fill = lines.length === 1 && lines[0].length === 1;
    const endRow = fill ? range.endRow : range.startRow + lines.length - 1;
    const changes: DataGridChange<Row, Meta>[] = [];
    let endColumn = range.startColumn;
    for (let row = range.startRow; row <= Math.min(endRow, rows.length - 1); row++) {
      const line = fill ? lines[0] : lines[row - range.startRow];
      const last = fill ? range.endColumn : range.startColumn + line.length - 1;
      for (let index = range.startColumn; index <= last && index < order.columns.length; index++) {
        endColumn = Math.max(endColumn, index);
        if (isReadOnly(row, index)) continue;
        const column = order.columns[index];
        const pasted = fill ? line[0] : line[index - range.startColumn];
        let value: unknown = pasted;
        if (column.parse) {
          try {
            value = column.parse(pasted);
          } catch {
            continue;
          }
        }
        if (!Object.is(value, column.value(rows[row]))) changes.push(change(row, index, value));
      }
    }
    if (changes.length) onCellsChange(changes);
    const corner = { row: range.startRow, column: range.startColumn };
    setSelection({
      active: corner,
      ranges: [box(corner, { row: Math.min(endRow, rows.length - 1), column: endColumn })],
    });
  };

  const fromGrid = (target: EventTarget) => {
    const element = scroller.current;
    // Events from popups in a portal bubble here too, but are not in the grid.
    return (
      element !== null &&
      target instanceof Element &&
      element.contains(target) &&
      !target.closest("[data-dg-editor]")
    );
  };

  const [menuCell, setMenuCell] = useState<Cell | null>(null);
  const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    if (!contextMenu) return;
    const hit = fromGrid(event.target) ? hitTest(event.clientX, event.clientY, false) : null;
    // Elsewhere, such as the header or an editor, the browser's own menu opens.
    if (!hit || hit === "corner") event.stopPropagation();
    else setMenuCell(hit);
  };

  const drag = useRef<{ rows: boolean; x: number; y: number; last: Cell } | null>(null);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // A finger scrolls. Its tap arrives as a click.
    if (event.pointerType === "touch" || event.button === 1) return;
    if (!fromGrid(event.target)) return;
    press(event, event.button === 0);
  };

  const press = (event: ReactPointerEvent | MouseEvent, canDrag: boolean) => {
    const hit = hitTest(event.clientX, event.clientY, false);
    if (!hit) return;
    const { rows, order, selection } = latest.current;
    if (hit === "corner") {
      setSelection({
        active: selection.active ?? { row: 0, column: 0 },
        ranges: [{ startRow: 0, endRow: rows.length - 1 }],
      });
      return;
    }
    if (!canDrag && "button" in event && event.button === 2) {
      // A right click on the selection keeps it, for a menu about all of it.
      const inside = selection.ranges.some(
        (range) =>
          hit.row >= range.startRow &&
          hit.row <= range.endRow &&
          hit.column >= (range.startColumn ?? -1) &&
          hit.column <= (range.endColumn ?? order.columns.length),
      );
      if (inside) return;
    }
    const mode: Mode = event.shiftKey ? "extend" : event.ctrlKey || event.metaKey ? "add" : "replace";
    const kept =
      hit.column < 0 ? selectRow(hit.row, mode) : (selectCell(hit, mode), true);
    if (!canDrag || !kept) return;

    drag.current = { rows: hit.column < 0, x: event.clientX, y: event.clientY, last: hit };
    let frame = 0;
    const follow = () => {
      const state = drag.current;
      const element = scroller.current;
      if (!state || !element) return;
      // Past an edge, the grid scrolls that way, faster the farther out.
      const bounds = element.getBoundingClientRect();
      const { metrics, rowHeight } = latest.current;
      const left = bounds.left + metrics.gutter + metrics.leftWidth;
      const right = bounds.left + size.current.width - metrics.rightWidth;
      const top = bounds.top + rowHeight;
      const bottom = bounds.top + size.current.height;
      const dx = state.rows ? 0 : Math.min(0, state.x - left) + Math.max(0, state.x - right);
      const dy = Math.min(0, state.y - top) + Math.max(0, state.y - bottom);
      if (dx || dy) element.scrollBy(Math.sign(dx) * Math.min(40, Math.abs(dx)), Math.sign(dy) * Math.min(40, Math.abs(dy)));
      const hit = hitTest(state.x, state.y, true);
      if (hit && hit !== "corner") {
        const cell = { row: hit.row, column: Math.max(0, hit.column) };
        if (cell.row !== state.last.row || cell.column !== state.last.column) {
          state.last = cell;
          if (state.rows) selectRow(cell.row, "extend");
          else selectCell(cell, "extend");
        }
      }
      frame = requestAnimationFrame(follow);
    };
    const move = (event: PointerEvent) => {
      if (!drag.current) return;
      drag.current.x = event.clientX;
      drag.current.y = event.clientY;
    };
    const end = () => {
      drag.current = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    frame = requestAnimationFrame(follow);
  };

  const touched = useRef(false);
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!touched.current || !fromGrid(event.target)) return;
    press(event, false);
  };

  const onDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!fromGrid(event.target)) return;
    const hit = hitTest(event.clientX, event.clientY, false);
    if (hit && hit !== "corner" && hit.column >= 0) startEditing(hit);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const element = scroller.current!;
    if (!(event.target instanceof Node) || !element.contains(event.target)) return;
    if (latest.current.editing) {
      if (event.key === "Escape") stopEditing();
      return;
    }
    // Keys pressed in a header menu or a control in a cell are theirs.
    if (event.target !== element || event.nativeEvent.isComposing) return;
    const { rows, order, selection, rowHeight } = latest.current;
    const lastRow = rows.length - 1;
    const lastColumn = order.columns.length - 1;
    if (lastRow < 0 || lastColumn < 0) return;
    const command = event.ctrlKey || event.metaKey;
    const { active } = selection;
    const range = selection.ranges.at(-1);
    const whole = range !== undefined && range.startColumn === undefined;

    const go = (target: Cell) => {
      event.preventDefault();
      if (event.shiftKey && active) {
        const next = whole
          ? { startRow: Math.min(active.row, target.row), endRow: Math.max(active.row, target.row) }
          : box(active, target);
        setSelection({ active, ranges: [...selection.ranges.slice(0, -1), next] });
      } else selectCell(target, "replace");
      scrollToCell(target);
    };
    // With Shift, the corner of the range away from the active cell is the one that moves.
    const from: Cell =
      event.shiftKey && active && range
        ? {
            row: active.row === range.startRow ? range.endRow : range.startRow,
            column: whole
              ? active.column
              : active.column === range.startColumn
                ? range.endColumn!
                : range.startColumn!,
          }
        : (active ?? { row: 0, column: 0 });
    const page = Math.max(1, Math.floor(size.current.height / rowHeight) - 2);

    switch (event.key) {
      case "ArrowUp":
        return go(active ? { ...from, row: command ? 0 : Math.max(0, from.row - 1) } : from);
      case "ArrowDown":
        return go(
          active ? { ...from, row: command ? lastRow : Math.min(lastRow, from.row + 1) } : from,
        );
      case "ArrowLeft":
        return go(
          active ? { ...from, column: command ? 0 : Math.max(0, from.column - 1) } : from,
        );
      case "ArrowRight":
        return go(
          active
            ? { ...from, column: command ? lastColumn : Math.min(lastColumn, from.column + 1) }
            : from,
        );
      case "PageUp":
        return go({ ...from, row: Math.max(0, from.row - page) });
      case "PageDown":
        return go({ ...from, row: Math.min(lastRow, from.row + page) });
      case "Home":
        return go({ row: command ? 0 : from.row, column: 0 });
      case "End":
        return go({ row: command ? lastRow : from.row, column: lastColumn });
    }
    if (command && event.key.toLowerCase() === "a") {
      event.preventDefault();
      setSelection({
        active: active ?? { row: 0, column: 0 },
        ranges: [{ startRow: 0, endRow: lastRow }],
      });
      return;
    }
    if (!active || command || event.altKey) return;
    if (event.key === "Escape") {
      selectCell(active, "replace");
    } else if (event.key === "Enter" || event.key === "F2") {
      event.preventDefault();
      startEditing(active);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      clearSelected();
    } else if (event.key === " " && event.shiftKey) {
      event.preventDefault();
      selectRow(active.row, "replace");
    } else if (event.key.length === 1) {
      // Typing replaces what is in the cell.
      event.preventDefault();
      startEditing(active, event.key);
    }
  };

  const onCopy = (event: ClipboardEvent<HTMLDivElement>) => {
    if (latest.current.editing || !fromGrid(event.target)) return;
    const text = copyText();
    if (text === null) return;
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
    if (event.type === "cut") clearSelected();
  };

  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (latest.current.editing || !fromGrid(event.target)) return;
    event.preventDefault();
    paste(event.clipboardData.getData("text/plain"));
  };

  const onResizeStart = useCallback(
    (index: number, event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const { order, metrics } = latest.current;
      const column = order.columns[index];
      const handle = event.currentTarget;
      const startX = event.clientX;
      const startWidth = metrics.widths[index];
      const direction = index >= order.left + order.center ? -1 : 1;
      let width = startWidth;
      handle.setPointerCapture(event.pointerId);
      const move = (event: PointerEvent) => {
        width = Math.max(
          column.minWidth ?? MIN_WIDTH,
          Math.round(startWidth + direction * (event.clientX - startX)),
        );
        setResized((resized) =>
          resized[column.id] === width ? resized : { ...resized, [column.id]: width },
        );
      };
      const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
        if (width !== startWidth) latest.current.onColumnResize?.(column.id, width);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", end);
      handle.addEventListener("pointercancel", end);
    },
    [],
  );

  const style = useMemo(() => {
    const style: Record<string, string | number> = {
      "--dg-rh": `${rowHeight}px`,
      "--dg-total": `${metrics.total}px`,
      "--dg-gutter": `${metrics.gutter}px`,
      width: metrics.total,
      // With room at the end, so the last row can come out from under the scrollbar.
      height: (rowCount + 1) * rowHeight + BAR,
    };
    for (let index = 0; index < columnCount; index++) {
      style[`--dg-x${index}`] = `${metrics.positions[index]}px`;
      style[`--dg-w${index}`] = `${metrics.widths[index]}px`;
    }
    return style as CSSProperties;
  }, [metrics, rowHeight, rowCount, columnCount]);

  // The selection is a few boxes drawn over the cells, one set for each part that
  // scrolls on its own, so that selecting renders no cell.
  const overlay = { left: [] as ReactNode[], center: [] as ReactNode[], right: [] as ReactNode[] };
  const draw = (
    key: string,
    startRow: number,
    endRow: number,
    startColumn: number,
    endColumn: number,
    className: string,
    content?: ReactNode,
  ) => {
    const top = (startRow + 1) * rowHeight;
    const height = (endRow - startRow + 1) * rowHeight;
    const { positions, widths, edges } = metrics;
    const props = content
      ? { "data-dg-editor": true, className }
      : { "aria-hidden": true, className };
    let from = Math.max(startColumn, 0);
    let to = Math.min(endColumn, order.left - 1);
    if (from <= to) {
      const width = positions[to] + widths[to] - positions[from];
      overlay.left.push(
        <div key={key} {...props} style={{ top, height, left: positions[from], width }}>
          {content}
        </div>,
      );
    }
    from = Math.max(startColumn, order.left);
    to = Math.min(endColumn, firstRight - 1);
    if (from <= to) {
      const left = edges[from - order.left];
      const width = edges[to - order.left + 1] - left;
      overlay.center.push(
        <div key={key} {...props} style={{ top, height, left, width }}>
          {content}
        </div>,
      );
    }
    from = Math.max(startColumn, firstRight);
    to = Math.min(endColumn, columnCount - 1);
    if (from <= to) {
      const width = positions[from] + widths[from] - positions[to];
      overlay.right.push(
        <div key={key} {...props} style={{ top, height, right: positions[to], width }}>
          {content}
        </div>,
      );
    }
  };

  const { active, ranges } = selection;
  const onlyActive =
    ranges.length === 1 &&
    active !== null &&
    ranges[0].startColumn === active.column &&
    ranges[0].endColumn === active.column &&
    ranges[0].startRow === active.row &&
    ranges[0].endRow === active.row;
  if (!onlyActive) {
    ranges.forEach((range, index) =>
      draw(
        `range-${index}`,
        range.startRow,
        range.endRow,
        range.startColumn ?? 0,
        range.endColumn ?? columnCount - 1,
        "absolute bg-accent/12",
      ),
    );
  }
  if (active && !editing) {
    draw(
      "active",
      active.row,
      active.row,
      active.column,
      active.column,
      // One pixel short on two sides, to sit inside the cell's lines.
      "absolute inset-ring-2 inset-ring-focus",
    );
  }
  if (editing && editing.row < rowCount && editing.column < columnCount) {
    const column = order.columns[editing.column];
    const row = rows[editing.row];
    const props: DataGridEditorProps<Row, Meta> = {
      value: column.value(row),
      row,
      rowIndex: editing.row,
      column,
      initialText: editing.initialText,
      commit,
      cancel: () => stopEditing(),
    };
    draw(
      "editor",
      editing.row,
      editing.row,
      editing.column,
      editing.column,
      "pointer-events-auto absolute select-text",
      column.editor?.(props) ?? editCell?.(props) ?? <TextEditor {...props} />,
    );
  }

  const wholeRows = ranges.filter((range) => range.startColumn === undefined);
  const activeShown =
    active !== null &&
    active.row >= view.rowStart &&
    active.row < view.rowEnd &&
    (active.column < order.left ||
      active.column >= firstRight ||
      (active.column >= view.columnStart && active.column < view.columnEnd));

  const body: ReactNode[] = [];
  const rowEnd = Math.min(view.rowEnd, rowCount);
  for (let index = view.rowStart; index < rowEnd; index++) {
    body.push(
      <GridRow
        key={index % view.rowPool}
        row={rows[index]}
        rowIndex={index}
        top={(index + 1) * rowHeight}
        order={order}
        columnStart={view.columnStart}
        columnEnd={view.columnEnd}
        columnPool={view.columnPool}
        label={rowNumbers ? String(rowNumberOffset + index + 1) : null}
        selected={wholeRows.some((range) => index >= range.startRow && index <= range.endRow)}
        activeColumn={active && active.row === index ? active.column : -1}
        activeId={activeId}
        renderCell={renderCell}
        rowTone={rowTone}
        cellTone={cellTone}
      />,
    );
  }

  const thumb =
    "pointer-events-auto absolute top-0 left-0 touch-none rounded-full border-2 border-transparent bg-text/25 bg-clip-padding hover:bg-text/40 active:bg-text/50";

  const frame = twMerge("relative h-full min-h-0", className);
  const inner = (
    <>
      <div
        ref={scroller}
        role="grid"
        tabIndex={0}
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-multiselectable
        aria-rowcount={rowCount + 1}
        aria-colcount={columnCount + 1}
        aria-activedescendant={activeShown ? activeId : undefined}
        // The browser's scrollbars are hidden. The grid draws its own, clear of the header and the pinned columns.
        className="group/grid relative h-full overflow-auto bg-content font-mono text-[13px] outline-none select-none [overflow-anchor:none] [scrollbar-width:none]"
        // At once, and not when React gets to it, so the cells are there for the next paint.
        onScroll={() => flushSync(updateView)}
        onPointerDown={(event) => {
          touched.current = event.pointerType === "touch";
          onPointerDown(event);
        }}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onContextMenu={onContextMenu}
        onKeyDown={onKeyDown}
        onCopy={onCopy}
        onCut={onCopy}
        onPaste={onPaste}
      >
        <div
          role="presentation"
          // Row lines behind the cells, for the moment a far jump gets ahead of them.
          className="relative bg-[linear-gradient(to_top,var(--color-line)_1px,transparent_1px)] bg-size-[100%_var(--dg-rh)]"
          style={style}
        >
          {/* Each stays at its side of the view, and holds the selection of the columns pinned there. */}
          <div role="presentation" className="pointer-events-none sticky left-0 z-3 size-0">
            {overlay.left}
          </div>
          <div role="presentation" className="pointer-events-none sticky right-0 z-3 ml-auto size-0">
            {overlay.right}
          </div>
          <GridHeader
            order={order}
            columnStart={view.columnStart}
            columnEnd={view.columnEnd}
            rowNumbers={rowNumbers}
            headerMenu={headerMenu}
            onResizeStart={onResizeStart}
          />
          {body}
          <div role="presentation" className="pointer-events-none absolute top-0 left-0 z-1 size-0">
            {overlay.center}
          </div>
        </div>
      </div>
      {/* Only the thumbs take the pointer, so the cells under the rest stay in reach. */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-0"
        style={{ top: rowHeight, bottom: BAR, width: BAR }}
      >
        <div ref={verticalThumb} className={`${thumb} w-full`} onPointerDown={onThumbDown("Y")} />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0"
        style={{
          left: metrics.gutter + metrics.leftWidth,
          right: metrics.rightWidth + BAR,
          height: BAR,
        }}
      >
        <div ref={horizontalThumb} className={`${thumb} h-full`} onPointerDown={onThumbDown("X")} />
      </div>
    </>
  );
  if (!contextMenu) return <div className={frame}>{inner}</div>;

  // A long press on a touch screen has no cell to go by, so it is about the active one.
  const target = menuCell ?? active;
  let items: ReactNode = null;
  if (target && target.row < rowCount && target.column < columnCount) {
    const row = rows[target.row];
    const column = target.column >= 0 ? order.columns[target.column] : null;
    items = contextMenu({
      row,
      rowIndex: target.row,
      column,
      value: column?.value(row),
      selection,
      copy: () => {
        const text = copyText();
        if (text !== null) void navigator.clipboard?.writeText(text);
      },
    });
  }
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger className={frame}>{inner}</ContextMenu.Trigger>
      <ContextMenu.Content>{items}</ContextMenu.Content>
    </ContextMenu.Root>
  );
}
