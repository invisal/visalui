import { Field, Textarea } from "@visaldb/design";

export default function Example() {
  return (
    <Field.Root name="notes" className="max-w-sm">
      <Field.Label>Notes</Field.Label>
      <Textarea />
    </Field.Root>
  );
}
