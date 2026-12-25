import { Checkbox } from "@visaldb/design";

export default function Example() {
  return (
    <Checkbox defaultChecked description="At most one email a day.">
      Email me about failed backups
    </Checkbox>
  );
}
