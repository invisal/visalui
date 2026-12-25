import { Copy16Regular } from "@fluentui/react-icons";
import { Menu } from "@visaldb/design";

<Menu.Root>
  {/* Takes the same props as Button. */}
  <Menu.Trigger>Actions</Menu.Trigger>
  <Menu.Content side="bottom" align="start">
    <Menu.Item icon={<Copy16Regular />} trailing="Ctrl C" onClick={() => {}}>
      Copy
    </Menu.Item>
    <Menu.CheckboxItem checked onCheckedChange={(checked) => {}}>
      Grid lines
    </Menu.CheckboxItem>
    <Menu.Separator />
    <Menu.Item danger>Delete…</Menu.Item>
  </Menu.Content>
</Menu.Root>;
