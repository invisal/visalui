import { Button, ControlGroup, Input, Select } from "@visaldb/design";

const columns = [
  { value: "customer", label: "customer" },
  { value: "status", label: "status" },
];

export default function Example() {
  return (
    <ControlGroup aria-label="Filter" className="w-96">
      <Select aria-label="Column" options={columns} defaultValue="status" className="w-32" />
      <Input aria-label="Contains" placeholder="Contains" />
      <Button variant="primary">Apply</Button>
    </ControlGroup>
  );
}
