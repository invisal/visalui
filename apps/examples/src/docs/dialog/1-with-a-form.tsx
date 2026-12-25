import { Dialog, Field, Input } from "@visaldb/design";

export default function Example() {
  return (
    <Dialog.Root
      onAction={async (data) => {
        if (data.get("name") === "blog") return { name: "This name is already used." };
      }}
    >
      <Dialog.Trigger variant="primary">New database</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>New database</Dialog.Title>
        <Dialog.Body>
          <Field.Root name="name">
            <Field.Label>Name</Field.Label>
            <Input required autoComplete="off" />
          </Field.Root>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close>Cancel</Dialog.Close>
          <Dialog.Submit>Create</Dialog.Submit>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
