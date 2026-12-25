import { Slider } from "@visaldb/design";

<Slider
  min={0}
  max={100}
  step={1}
  largeStep={10} // for Page Up and Page Down. 10 steps unless you set it
  name="memory"
  disabled={false}
  formatValue={(value) => `${value} GB`}
  // Without these it keeps its own value. Start it with defaultValue.
  value={50}
  onValueChange={(value) => {}} // all the way through a drag
  onValueCommitted={(value) => {}} // once at the end, so save here
/>;
