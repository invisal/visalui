import { DotChart, DotChartKey } from "@visaldb/design";

<DotChart
  label="Memory used in the last hour" // for screen readers
  points={[{ time: Date.now(), value: 4 }]} // oldest first
  max={8} // the value of a full column
  valueTicks={[0, 4, 8]} // values to name on the left
  formatValue={(value) => `${value} GB`}
  formatTime={(time) => new Date(time).toLocaleTimeString()}
  className="h-48" // the height decides how many dots fit
/>;

// Two parts of one total, named from the bottom.
<DotChartKey series={["This server", "Other programs"]} />;
<DotChart
  label="CPU"
  series={["This server", "Other programs"]}
  points={[{ time: Date.now(), values: [30, 12] }]}
  max={100}
  formatValue={(value) => `${value}%`}
  formatTime={(time) => new Date(time).toLocaleTimeString()}
  className="h-48"
/>;
