import { Field, Form, Input } from "@visaldb/design";

<Form.Root
  onAction={async (data) => {
    data.get("name");
    // Return nothing when it worked, or what went wrong:
    // "Could not save." for the form, { name: "Already used." } for a field.
  }}
>
  <Field.Root name="name">
    <Field.Label>Name</Field.Label>
    <Input required />
  </Field.Root>
  <Form.Footer>
    <Form.Submit>Save</Form.Submit>
  </Form.Footer>
</Form.Root>;
