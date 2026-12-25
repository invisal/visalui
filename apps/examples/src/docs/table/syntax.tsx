import { Table, TableCell, TableFrame, TableHead, TableRow } from "@visaldb/design";

<TableFrame>
  <Table
    variant="list" // or "grid" for raw data
  >
    <thead>
      <tr>
        <TableHead>Name</TableHead>
        <TableHead numeric>Rows</TableHead>
      </tr>
    </thead>
    <tbody>
      <TableRow selected={false}>
        <TableCell>orders</TableCell>
        <TableCell numeric>10,482</TableCell>
      </TableRow>
    </tbody>
  </Table>
</TableFrame>;
