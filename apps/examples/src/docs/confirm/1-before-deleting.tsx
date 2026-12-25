import { Button, confirm, toast } from "@visaldb/design";

export default function Example() {
  return (
    <Button
      onClick={async () => {
        const sure = await confirm({
          title: "Delete shop_staging?",
          description: "You can’t undo this.",
          action: "Delete",
          danger: true,
        });
        if (sure) toast("Deleted");
      }}
    >
      Delete…
    </Button>
  );
}
