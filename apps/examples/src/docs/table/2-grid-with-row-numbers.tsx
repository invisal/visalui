import {
  Table,
  TableCell,
  TableCorner,
  TableHead,
  TableRow,
  TableRowNumber,
} from "@visaldb/design";
import { useState } from "react";

const tables = [
  { name: "orders", rows: "10,482" },
  { name: "customers", rows: "8,214" },
];

export default function Example() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="overflow-x-auto">
      <Table variant="grid">
        <thead>
          <tr>
            <TableCorner />
            <TableHead>name</TableHead>
            <TableHead numeric>rows</TableHead>
          </tr>
        </thead>
        <tbody>
          {tables.map(({ name, rows }, i) => (
            <TableRow key={name} selected={i === selected}>
              <TableRowNumber aria-label={`Select row ${i + 1}`} onClick={() => setSelected(i)}>
                {i + 1}
              </TableRowNumber>
              <TableCell>{name}</TableCell>
              <TableCell numeric>{rows}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
