import {
  Button,
  Card,
  ContextMenu,
  DataGrid,
  DataGridSelectEditor,
  selectedRows,
} from "@visaldb/design";
import type { DataGridColumn, DataGridSelection } from "@visaldb/design";
import { useMemo, useState } from "react";

type Row = { id: number; customer: string; status: string; total: number | null };
type Meta = { options?: string[] };

const columns: DataGridColumn<Row, Meta>[] = [
  { id: "id", header: "id", value: (row) => row.id, width: 72, numeric: true },
  { id: "customer", header: "customer", value: (row) => row.customer, width: 200 },
  {
    id: "status",
    header: "status",
    value: (row) => row.status,
    meta: { options: ["paid", "pending", "failed", "refunded"] },
  },
  {
    id: "total",
    header: "total",
    value: (row) => row.total,
    numeric: true,
    format: (value) => (value as number).toFixed(2),
    parse: (text) => {
      if (text.trim() === "") return null;
      const total = Number(text);
      if (Number.isNaN(total)) throw new Error("Not a number");
      return total;
    },
  },
];

const saved: Row[] = [
  { id: 1, customer: "Harbor Print Co.", status: "paid", total: 182.4 },
  { id: 2, customer: "Lind Studio", status: "pending", total: 64 },
  { id: 3, customer: "Beck & Daughters", status: "paid", total: null },
  { id: 4, customer: "Nair Consulting", status: "failed", total: 920.15 },
  { id: 5, customer: "Osei Hardware", status: "paid", total: 38.9 },
];

export default function Example() {
  // Nothing is saved: changes are kept beside the rows, and shown with a tone.
  const [edits, setEdits] = useState<Record<number, Partial<Row>>>({});
  // The saved rows, with the new ones where they were put.
  const [list, setList] = useState(saved);
  const [added, setAdded] = useState<number[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [selection, setSelection] = useState<DataGridSelection>({ active: null, ranges: [] });

  const rows = useMemo(
    () => list.map((row) => ({ ...row, ...edits[row.id] })),
    [list, edits],
  );
  const isAdded = (row: Row) => added.includes(row.id);
  const addRow = () => {
    const row = { id: list.length + 1, customer: "", status: "pending", total: null };
    // Below the row the active cell is in. With none, at the top.
    const index = selection.active ? selection.active.row + 1 : 0;
    setList([...list.slice(0, index), row, ...list.slice(index)]);
    setAdded([...added, row.id]);
    // Moves to the new row, so the next one goes below it.
    const cell = { row: index, column: 1 };
    setSelection({
      active: cell,
      ranges: [{ startRow: index, endRow: index, startColumn: 1, endColumn: 1 }],
    });
  };
  const chosen = selectedRows(selection).map((index) => rows[index].id);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button onClick={addRow}>Add row</Button>
        <Button
          disabled={chosen.length === 0}
          onClick={() => setRemoved([...new Set([...removed, ...chosen])])}
        >
          Remove {chosen.length || ""}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setEdits({});
            setList(saved);
            setAdded([]);
            setSelection({ active: null, ranges: [] });
            setRemoved([]);
          }}
        >
          Discard changes
        </Button>
      </div>
      <Card className="h-72">
        <DataGrid<Row, Meta>
          aria-label="Orders"
          rows={rows}
          columns={columns}
          getRowKey={(row) => row.id}
          rowNumbers
          selection={selection}
          onSelectionChange={setSelection}
          readOnly={(row, column) => column.id === "id" || removed.includes(row.id)}
          rowTone={(row) =>
            removed.includes(row.id) ? "removed" : isAdded(row) ? "added" : undefined
          }
          cellTone={(row, column) =>
            !isAdded(row) && edits[row.id] && column.id in edits[row.id] ? "changed" : undefined
          }
          editCell={(props) =>
            props.column.meta?.options ? (
              <DataGridSelectEditor options={props.column.meta.options} {...props} />
            ) : undefined
          }
          contextMenu={({ row, copy }) => (
            <>
              <ContextMenu.Item onClick={copy}>Copy</ContextMenu.Item>
              <ContextMenu.Item onClick={addRow}>Add row below</ContextMenu.Item>
              <ContextMenu.Separator />
              {removed.includes(row.id) ? (
                <ContextMenu.Item
                  onClick={() => setRemoved(removed.filter((id) => id !== row.id))}
                >
                  Keep row
                </ContextMenu.Item>
              ) : (
                <ContextMenu.Item danger onClick={() => setRemoved([...removed, row.id])}>
                  Remove row
                </ContextMenu.Item>
              )}
            </>
          )}
          onCellsChange={(changes) =>
            setEdits((edits) => {
              const next = { ...edits };
              for (const { rowKey, column, value } of changes) {
                next[rowKey as number] = { ...next[rowKey as number], [column.id]: value };
              }
              return next;
            })
          }
        />
      </Card>
    </div>
  );
}
