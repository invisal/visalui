import { DotChart } from "@visaldb/design";

const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const points = Array.from({ length: 240 }, (_, i) => ({
  time: Date.UTC(2027, 0, 1) + i * 15_000,
  value: 4 + 2.5 * Math.sin(i / 25),
}));

export default function Example() {
  return (
    <DotChart
      label="Memory used in the last hour, out of 8 GB"
      points={points}
      max={8}
      formatValue={(value) => `${value.toFixed(1)} GB`}
      formatTime={(time) => clock.format(time)}
      className="h-48"
    />
  );
}
