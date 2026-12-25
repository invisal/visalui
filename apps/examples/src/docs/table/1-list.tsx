import { Table, TableCell, TableFrame, TableHead, TableRow } from "@visaldb/design";

const tables = [
  { name: "orders", rows: "10,482", changed: "Today" },
  { name: "customers", rows: "8,214", changed: "Yesterday" },
];

export default function Example() {
  return (
    <TableFrame>
      <Table>
        <thead>
          <tr>
            <TableHead>Name</TableHead>
            <TableHead numeric>Rows</TableHead>
            <TableHead>Changed</TableHead>
          </tr>
        </thead>
        <tbody>
          {tables.map(({ name, rows, changed }) => (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell numeric>{rows}</TableCell>
              <TableCell>{changed}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </TableFrame>
  );
}
