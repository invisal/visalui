import { Copy16Regular, Delete16Regular } from "@fluentui/react-icons";
import { Menu, toast } from "@visaldb/design";

export default function Example() {
  return (
    <Menu.Root>
      <Menu.Trigger>Actions</Menu.Trigger>
      <Menu.Content>
        <Menu.Item icon={<Copy16Regular />} onClick={() => toast("Copied")}>
          Copy
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item icon={<Delete16Regular />} danger onClick={() => toast("Deleted")}>
          Delete
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}
