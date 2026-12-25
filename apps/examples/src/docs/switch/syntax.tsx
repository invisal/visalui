import { Switch } from "@visaldb/design";

<Switch
  description="Help under the label."
  disabled={false}
  // Without these it keeps its own state. Start it with defaultChecked.
  checked
  onCheckedChange={(checked) => {}}
>
  Label
</Switch>;
