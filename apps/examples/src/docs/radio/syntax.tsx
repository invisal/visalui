import { Radio, RadioGroup } from "@visaldb/design";

<RadioGroup
  name="plan"
  required
  // Without these it keeps its own value. Start it with defaultValue.
  value="daily"
  onValueChange={(value) => {}}
>
  <Radio value="daily" description="Help under the label.">
    Every day
  </Radio>
  <Radio value="never">Never</Radio>
</RadioGroup>;
