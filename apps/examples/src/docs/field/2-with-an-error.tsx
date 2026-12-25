import { Field, Input } from "@visaldb/design";

export default function Example() {
  return (
    <Field.Root error="This name is already used." className="max-w-sm">
      <Field.Label>Name</Field.Label>
      <Input defaultValue="blog" />
    </Field.Root>
  );
}
