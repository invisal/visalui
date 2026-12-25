import { Checkbox } from "@visaldb/design";

<Checkbox
  name="agree"
  required
  description="Help under the label."
  indeterminate={false} // some, but not all
  // Without these it keeps its own state. Start it with defaultChecked.
  checked
  onCheckedChange={(checked) => {}}
>
  Label
</Checkbox>;
