import { Button, confirm, toast } from "@visaldb/design";

export default function Example() {
  return (
    <Button
      onClick={async () => {
        if (await confirm({ title: "Send the invoice now?", action: "Send" })) toast("Sent");
      }}
    >
      Send…
    </Button>
  );
}
