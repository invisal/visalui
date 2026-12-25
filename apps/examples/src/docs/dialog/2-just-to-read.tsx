import { Dialog } from "@visaldb/design";

export default function Example() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Details</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Last backup</Dialog.Title>
        <Dialog.Body>
          <p>Finished at 03:12 and took 4 minutes.</p>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
