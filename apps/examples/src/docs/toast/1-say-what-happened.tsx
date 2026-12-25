import { Button, toast } from "@visaldb/design";

export default function Example() {
  return <Button onClick={() => toast("Saved")}>Save</Button>;
}
