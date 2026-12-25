import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

/** Distance between dots, and their size. */
const pitch = 8;
const dot = 4;

export type DotPoint = { time: number; value: number };
/** Two parts of one total, such as our CPU and that of the rest. In the order of `series`. */
export type StackedDotPoint = { time: number; values: readonly [number, number] };

/**
 * From the bottom. The first is what the chart is about, so only that one has a color.
 * There are two, as more grays look the same in dots this small.
 */
const colors = [
  { body: "stroke-accent/45", top: "stroke-accent", key: "bg-accent" },
  { body: "stroke-text/40", top: "stroke-text/75", key: "bg-text/75" },
];

type DotChartProps = {
  /** Says what the chart shows, for screen readers. */
  label: string;
  /** The value of a full column. When stacked, of all parts together. */
  max: number;
  /** Values to name on the left side. */
  valueTicks?: number[];
  formatValue: (value: number) => string;
  formatTime: (time: number) => string;
  /** Sets the height, which decides how many dots fit. */
  className?: string;
} & (
  | {
      /** Oldest first. */
      points: DotPoint[];
      series?: undefined;
    }
  | {
      points: StackedDotPoint[];
      /** Stacks the values: their names, from the bottom. */
      series: readonly [string, string];
    }
);

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/** How many dots each part gets. The column is as tall as its total, whatever the rounding. */
function partHeights(values: readonly number[], max: number, rows: number) {
  const total = sum(values);
  // Anything above zero gets at least one dot.
  const least = values.filter((value) => value > 0).length;
  const height = Math.min(rows, Math.max(least, Math.round((total / max) * rows)));
  const heights = values.map((value) =>
    value > 0 ? Math.max(1, Math.round((value / total) * height)) : 0,
  );
  // The largest makes up for the rounding, as there it shows the least.
  const largest = values.indexOf(Math.max(...values));
  heights[largest] = Math.max(0, heights[largest] + height - sum(heights));
  return heights;
}

/** Every dot is a round line end, so thousands of them are one element. */
const dots = (at: [column: number, row: number][], rows: number) =>
  at
    .map(([column, row]) => `M${(column + 0.5) * pitch} ${(rows - row) * pitch - dot / 2}h0`)
    .join("");

const minute = 60_000;
const timeSteps = [5, 10, 15, 30, 60, 180, 360, 720, 1440].map((step) => step * minute);

/** Round clock times between two moments, far enough apart for their labels. */
function timeTicks(start: number, end: number, width: number) {
  const most = Math.max(1, Math.floor(width / 90));
  const step =
    timeSteps.find((step) => (end - start) / step <= most) ?? timeSteps[timeSteps.length - 1];
  const zone = new Date(end).getTimezoneOffset() * minute;
  const ticks: number[] = [];
  for (let time = Math.ceil((start - zone) / step) * step + zone; time <= end; time += step)
    ticks.push(time);
  return ticks;
}

/**
 * One measure over time, as columns of dots that light up from the bottom. With
 * series, each column is stacked from its parts. Name them with a DotChartKey.
 */
export function DotChart({
  label,
  points: given,
  series,
  max,
  valueTicks = [0, max / 2, max],
  formatValue,
  formatTime,
  className,
}: DotChartProps) {
  const frame = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ columns: 0, rows: 0 });
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({
        columns: Math.floor(contentRect.width / pitch),
        rows: Math.floor((contentRect.height + pitch - dot) / pitch),
      }),
    );
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  const points = given.map((point) => {
    const values = "values" in point ? point.values : [point.value];
    return { time: point.time, values, total: sum(values) };
  });
  const { rows } = size;
  const columns = points.length ? size.columns : 0;
  // The highest total in each column's stretch of time, so no peak is lost. Its parts
  // are from that same moment, or they would add up to more than there ever was.
  const peaks = Array.from({ length: columns }, (_, column) => {
    const start = Math.floor((column * points.length) / columns);
    const end = Math.floor(((column + 1) * points.length) / columns);
    return points
      .slice(start, Math.max(start + 1, end))
      .reduce((peak, point) => (point.total >= peak.total ? point : peak));
  });
  const off: [number, number][] = [];
  const parts = colors.map((color) => ({
    color,
    body: [] as [number, number][],
    top: [] as [number, number][],
  }));
  peaks.forEach(({ values }, column) => {
    let row = 0;
    partHeights(values, max, rows).forEach((height, part) => {
      const { body, top } = parts[part];
      for (const end = Math.min(rows, row + height); row < end; row++)
        (row === end - 1 || column === active ? top : body).push([column, row]);
    });
    for (; row < rows; row++) off.push([column, row]);
  });

  const width = columns * pitch;
  const shown = active !== null && active < columns ? active : null;
  const x = shown === null ? 0 : (shown + 0.5) * pitch;
  const start = points[0]?.time ?? 0;
  const end = points[points.length - 1]?.time ?? 0;
  const ticks = timeTicks(start, end, width)
    .map((time) => ({ time, x: ((time - start) / (end - start)) * width }))
    // Labels are centered, so those at the very ends would stick out.
    .filter(({ x }) => x > 20 && x < width - 20);
  const every = Math.max(1, Math.floor(points.length / 12));

  return (
    <div className={twMerge("relative flex", className)}>
      <div aria-hidden className="relative w-14 shrink-0 text-text-muted tabular-nums">
        {rows > 0 &&
          valueTicks.map((value) => (
            <span
              key={value}
              className="absolute -translate-y-1/2 whitespace-nowrap"
              // Level with the middle of the dots it names.
              style={{ top: (0.5 + (1 - value / max) * (rows - 1)) * pitch }}
            >
              {formatValue(value)}
            </span>
          ))}
      </div>
      <div
        ref={frame}
        tabIndex={0}
        role="group"
        aria-label={`${label}. Use the arrow keys to read values.`}
        // The room below is for the times.
        className="mb-7 min-w-0 flex-1 rounded-sm focus-visible:outline-2 focus-visible:outline-accent"
        onPointerMove={(event) => {
          const { left } = plot.current!.getBoundingClientRect();
          const column = Math.floor((event.clientX - left) / pitch);
          setActive(Math.max(0, Math.min(columns - 1, column)));
        }}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(event) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          if (event.key === "Escape") setActive(null);
          if (!step) return;
          event.preventDefault();
          setActive(Math.max(0, Math.min(columns - 1, (shown ?? columns) + step)));
        }}
      >
        {/* Whole pixels keep the dots sharp, so what is left over goes to both sides. */}
        <div ref={plot} className="relative mx-auto h-full" style={{ width }}>
          <svg
            aria-hidden
            width={width}
            height={rows * pitch}
            strokeWidth={dot}
            strokeLinecap="round"
            className="absolute top-0 left-0 overflow-visible"
          >
            <path className="stroke-line" d={dots(off, rows)} />
            {parts.map(({ color, body, top }) => (
              <g key={color.key}>
                <path className={color.body} d={dots(body, rows)} />
                <path className={color.top} d={dots(top, rows)} />
              </g>
            ))}
          </svg>
          <div aria-hidden className="text-text-muted tabular-nums">
            {ticks.map(({ time, x }) => (
              <span
                key={time}
                className="absolute flex -translate-x-1/2 flex-col items-center whitespace-nowrap before:h-1.5 before:w-px before:bg-line-strong"
                style={{ left: x, top: rows * pitch }}
              >
                {formatTime(time)}
              </span>
            ))}
          </div>
          <div aria-live="polite">
            {shown !== null && (
              <div
                className="pointer-events-none absolute top-0 z-1 rounded-md border border-line bg-content px-2.5 py-1 whitespace-nowrap shadow-raised-soft"
                // Beside the column, on the side with more room.
                style={x < width / 2 ? { left: x + 10 } : { right: `calc(100% - ${x - 10}px)` }}
              >
                <div className="flex justify-between gap-2">
                  <span className="font-medium tabular-nums">
                    {formatValue(peaks[shown].total)}
                  </span>
                  <span className="text-text-muted tabular-nums">
                    {formatTime(peaks[shown].time)}
                  </span>
                </div>
                {/* From the top, like the dots. */}
                {series
                  ?.map((name, part) => (
                    <div key={name} className="flex items-center gap-2">
                      <Swatch part={part} />
                      <span className="mr-auto pr-2 text-text-muted">{name}</span>
                      <span className="tabular-nums">
                        {formatValue(peaks[shown].values[part])}
                      </span>
                    </div>
                  ))
                  .reverse()}
              </div>
            )}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        {series && (
          <thead>
            <tr>
              <th scope="col">Time</th>
              {series.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {points
            .filter((_, i) => i % every === 0)
            .map(({ time, values }) => (
              <tr key={time}>
                <th scope="row">{formatTime(time)}</th>
                {values.map((value, part) => (
                  <td key={part}>{formatValue(value)}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

function Swatch({ part }: { part: number }) {
  const { key } = colors[part];
  return <span aria-hidden className={twMerge("size-2 shrink-0 rounded-full", key)} />;
}

/** Says which color is which in a stacked DotChart. Give it the same series. */
export function DotChartKey({
  series,
  className,
}: {
  series: readonly [string, string];
  className?: string;
}) {
  return (
    <ul className={twMerge("flex flex-wrap items-center gap-x-4 gap-y-1", className)}>
      {series.map((name, part) => (
        <li key={name} className="flex items-center gap-2 text-text-muted">
          <Swatch part={part} />
          {name}
        </li>
      ))}
    </ul>
  );
}
