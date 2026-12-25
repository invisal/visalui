import { Field, Input } from "@visaldb/design";

<Field.Root
  name="name" // the name in the form's data
  error={undefined} // only if you check it yourself, as forms fill this in
  validate={(value) => (value === "admin" ? "Choose another name." : null)}
>
  <Field.Label>Name</Field.Label>
  <Input required />
  <Field.Description>Used in the address, so keep it short.</Field.Description>
</Field.Root>;
