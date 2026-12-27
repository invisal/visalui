import { RowEncoding, type RowGroup } from "./row-encoding";

// One row of (name, age, email) as SQLite stores it: 'Alice', 30, NULL.
// A type and its value share a color. NULL has a type and no value.
const header: RowGroup = {
  label: "Header",
  fields: [
    { label: "Header size", value: "04", bytes: 1 },
    { label: "Type of name", value: "17", bytes: 1, color: "blue" },
    { label: "Type of age", value: "01", bytes: 1, color: "green" },
    { label: "Type of email", value: "00", bytes: 1, color: "amber" },
  ],
};
const body: RowGroup = {
  label: "Body",
  fields: [
    { label: "name", value: "Alice", bytes: 5, color: "blue" },
    { label: "age", value: "1E", bytes: 1, color: "green" },
  ],
};
const subtle = (group: RowGroup): RowGroup => ({
  ...group,
  fields: group.fields.map((field) => ({ ...field, subtle: true })),
});

export default function Example() {
  return (
    <div className="flex flex-col gap-4">
      <p>First, the header says what follows.</p>
      <RowEncoding groups={[header, subtle(body)]} />
      <p>Then the values, in the same order.</p>
      <RowEncoding groups={[subtle(header), body]} />
    </div>
  );
}
