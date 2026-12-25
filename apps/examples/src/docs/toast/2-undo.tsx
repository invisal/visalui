import { Button, toast } from "@visaldb/design";

export default function Example() {
  return (
    <Button
      onClick={() =>
        toast("Moved to Archive", { action: "Undo", onAction: () => void toast("Moved back") })
      }
    >
      Archive
    </Button>
  );
}
