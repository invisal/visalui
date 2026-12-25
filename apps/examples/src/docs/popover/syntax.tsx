import { Popover } from "@visaldb/design";

<Popover.Root>
  {/* Trigger and Close take the same props as Button. */}
  <Popover.Trigger>Rename</Popover.Trigger>
  <Popover.Content aria-label="Rename" side="bottom" align="start" className="w-72">
    <Popover.Close>Done</Popover.Close>
  </Popover.Content>
</Popover.Root>;
