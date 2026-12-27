import { Card, DataGrid, type DataGridColumn } from "@visaldb/design";

type Row = number[];

const columns: DataGridColumn<Row>[] = [
  { id: "id", header: "id", value: (row) => row[0], width: 96, numeric: true, pin: "left" },
  ...Array.from({ length: 200 }, (_, i): DataGridColumn<Row> => ({
    id: `m${i + 1}`,
    header: `metric_${i + 1}`,
    value: (row) => row[i + 1],
    width: 120,
    numeric: true,
  })),
];

// 100,000 rows of 201 columns: 20 million cells.
const rows: Row[] = Array.from({ length: 100_000 }, (_, r) =>
  Array.from({ length: 201 }, (_, c) => (c === 0 ? r + 1 : (r * 31 + c * 17) % 1000)),
);

export default function Example() {
  return (
    <Card className="h-96">
      <DataGrid aria-label="Metrics" rows={rows} columns={columns} rowNumbers />
    </Card>
  );
}
