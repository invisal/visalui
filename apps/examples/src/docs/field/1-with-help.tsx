import { Field, Input } from "@visaldb/design";

export default function Example() {
  return (
    <Field.Root name="name" className="max-w-sm">
      <Field.Label>Name</Field.Label>
      <Input autoComplete="off" />
      <Field.Description>Used in the address, so keep it short.</Field.Description>
    </Field.Root>
  );
}
