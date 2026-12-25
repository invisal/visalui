import { DotChart, DotChartKey } from "@visaldb/design";

const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const series = ["This server", "Other programs"] as const;
const points = Array.from({ length: 240 }, (_, i) => ({
  time: Date.UTC(2027, 0, 1) + i * 15_000,
  values: [35 + 20 * Math.sin(i / 25), 15 + 5 * Math.cos(i / 12)] as const,
}));

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <DotChartKey series={series} />
      <DotChart
        label="CPU"
        series={series}
        points={points}
        max={100}
        formatValue={(value) => `${Math.round(value)}%`}
        formatTime={(time) => clock.format(time)}
        className="h-48"
      />
    </div>
  );
}
