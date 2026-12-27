import {
  ContextMenu,
  DataGrid,
  DataGridSelectEditor,
  selectedRows,
  type DataGridColumn,
} from "@visaldb/design";

type Row = { id: number; name: string; status: string };
// Anything you want to know about a column later. The grid never reads it.
type Meta = { type: "integer" | "text" } | { type: "enum"; options: string[] };

// Keep the same array between renders: outside the component, or in useMemo.
const columns: DataGridColumn<Row, Meta>[] = [
  {
    id: "id",
    header: "id",
    value: (row) => row.id, // as it is stored: a number, a string, an object, null
    width: 80,
    minWidth: 48,
    numeric: true,
    pin: "left", // or "right"
    resizable: true,
    meta: { type: "integer" },
    format: (value) => String(value), // to text, for copy and the default cell
    parse: (text) => Number(text), // from text, for paste and typing. Throw to refuse it.
    render: ({ value }) => undefined, // for this column. undefined falls back to renderCell.
    editor: (props) => undefined, // for this column. undefined falls back to editCell.
  },
];

// The parent decides the height. The grid fills it and scrolls inside.
<div className="h-96">
  <DataGrid<Row, Meta>
    aria-label="Customers"
    rows={[{ id: 1, name: "orders", status: "active" }]}
    columns={columns}
    getRowKey={(row) => row.id}
    rowHeight={34}
    rowNumbers
    rowNumberOffset={50} // the second page starts at 51
    // undefined is the default: the text, cut short, or a muted "null"
    renderCell={({ value, row, rowIndex, column }) => undefined}
    // undefined is the default: a text box
    editCell={(props) =>
      props.column.meta?.type === "enum" ? (
        <DataGridSelectEditor options={props.column.meta.options} {...props} />
      ) : undefined
    }
    readOnly={(row, column) => column.id === "id"} // or just readOnly
    rowTone={(row) => undefined} // "added", "removed" or "changed"
    cellTone={(row, column) => undefined}
    // Without these it keeps its own selection.
    selection={{ active: { row: 0, column: 0 }, ranges: [] }}
    onSelectionChange={(selection) => selectedRows(selection)} // rows chosen by their number
    headerMenu={(column) => null} // such as a Menu to pin or hide the column
    // The menu for a right click on a cell or a row number. column is null on a row number.
    contextMenu={({ row, rowIndex, column, value, selection, copy }) => (
      <ContextMenu.Item onClick={copy}>Copy</ContextMenu.Item>
    )}
    onColumnResize={(id, width) => {}} // once, when the drag ends
    // Every change at once: one for an edit, many for a paste or Delete.
    onCellsChange={(changes) => {
      for (const { rowKey, rowIndex, row, column, value } of changes) {
      }
    }}
  />
</div>;
