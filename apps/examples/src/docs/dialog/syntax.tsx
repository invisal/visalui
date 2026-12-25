import { Dialog } from "@visaldb/design";

<Dialog.Root
  // Closes when this is done. Return a message to keep it open and show it.
  onAction={async (data) => {}}
  // Without these it opens from its Trigger.
  open
  onOpenChange={(open) => {}}
>
  {/* Trigger, Close and Submit take the same props as Button. */}
  <Dialog.Trigger>Rename…</Dialog.Trigger>
  <Dialog.Content className="max-w-md">
    <Dialog.Title>Rename database</Dialog.Title>
    <Dialog.Body>
      <Dialog.Description>Apps that use the old name will stop working.</Dialog.Description>
    </Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close>Cancel</Dialog.Close>
      <Dialog.Submit>Rename</Dialog.Submit>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>;
