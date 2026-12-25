import { Field, Form, Input, toast } from "@visaldb/design";

export default function Example() {
  return (
    <Form.Root
      className="max-w-sm"
      onAction={async (data) => {
        // Stands in for a request.
        await new Promise((done) => setTimeout(done, 600));
        if (data.get("name") === "blog") return { name: "This name is already used." };
        toast("Saved");
      }}
    >
      <Field.Root name="name">
        <Field.Label>Name</Field.Label>
        <Input required autoComplete="off" defaultValue="blog" />
      </Field.Root>
      <Form.Footer>
        <Form.Submit>Save</Form.Submit>
      </Form.Footer>
    </Form.Root>
  );
}
