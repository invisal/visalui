import { Field, Input } from "@visaldb/design";

export default function Example() {
  return (
    <Field.Root name="email" className="max-w-sm">
      <Field.Label>Email</Field.Label>
      <Input type="email" placeholder="name@example.com" />
    </Field.Root>
  );
}
