import { Copy16Regular, Delete16Regular } from "@fluentui/react-icons";
import { ContextMenu, toast } from "@visaldb/design";

export default function Example() {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger className="grid h-32 place-items-center rounded-lg border border-dashed border-line-strong text-text-muted">
        Right-click here
      </ContextMenu.Trigger>
      <ContextMenu.Content>
        <ContextMenu.Item icon={<Copy16Regular />} onClick={() => toast("Copied")}>
          Copy
        </ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.Item icon={<Delete16Regular />} danger onClick={() => toast("Deleted")}>
          Delete
        </ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  );
}
