import { Input, Popover } from "@visaldb/design";

export default function Example() {
  return (
    <Popover.Root>
      <Popover.Trigger>Rename</Popover.Trigger>
      <Popover.Content aria-label="Rename" className="flex gap-2">
        <Input aria-label="Name" defaultValue="shop_production" className="flex-1" />
        <Popover.Close variant="primary">Save</Popover.Close>
      </Popover.Content>
    </Popover.Root>
  );
}
