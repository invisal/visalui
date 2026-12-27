import { Copy16Regular } from "@fluentui/react-icons";
import { ContextMenu } from "@visaldb/design";

<ContextMenu.Root>
  {/* A div. Right-click it, or press it for long on a touch screen. */}
  <ContextMenu.Trigger className="p-6">orders</ContextMenu.Trigger>
  <ContextMenu.Content>
    {/* The same items as in a Menu. */}
    <ContextMenu.Item icon={<Copy16Regular />} trailing="Ctrl C" onClick={() => {}}>
      Copy
    </ContextMenu.Item>
    <ContextMenu.CheckboxItem checked onCheckedChange={(checked) => {}}>
      Pinned
    </ContextMenu.CheckboxItem>
    <ContextMenu.Separator />
    <ContextMenu.Item danger>Delete…</ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>;
