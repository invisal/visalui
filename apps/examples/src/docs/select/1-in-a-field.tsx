import { Field, Select } from "@visaldb/design";

const engines = [
  { value: "postgres", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "sqlite", label: "SQLite" },
];

export default function Example() {
  return (
    <Field.Root name="engine" className="max-w-sm">
      <Field.Label>Engine</Field.Label>
      <Select options={engines} placeholder="Choose one" />
    </Field.Root>
  );
}
