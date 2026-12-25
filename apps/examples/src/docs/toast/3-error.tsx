import { Button, toast } from "@visaldb/design";

export default function Example() {
  return (
    <Button onClick={() => toast.error("Could not reach the server.")}>Fail</Button>
  );
}
