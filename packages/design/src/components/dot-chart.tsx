import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

/** Distance between dots, and their size. */
const pitch = 8;
const dot = 4;

export type DotPoint = { time: number; value: number };

type DotChartProps = {
  /** Says what the chart shows, for screen readers. */
  label: string;
  /** Oldest first. */
  points: DotPoint[];
  /** The value of a full column. */
  max: number;
  /** Values to name on the left side. */
  valueTicks?: number[];
  formatValue: (value: number) => string;
  formatTime: (time: number) => string;
  /** Sets the height, which decides how many dots fit. */
  className?: string;
};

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

/** One measure over time, as columns of dots that light up from the bottom. */
export function DotChart({
  label,
  points,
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

  const { rows } = size;
  const columns = points.length ? size.columns : 0;
  // The highest value in each column's stretch of time, so no peak is lost.
  const peaks = Array.from({ length: columns }, (_, column) => {
    const start = Math.floor((column * points.length) / columns);
    const end = Math.floor(((column + 1) * points.length) / columns);
    return points
      .slice(start, Math.max(start + 1, end))
      .reduce((peak, point) => (point.value >= peak.value ? point : peak));
  });
  // Anything above zero gets at least one dot.
  const heights = peaks.map(({ value }) =>
    Math.min(rows, value > 0 ? Math.max(1, Math.round((value / max) * rows)) : 0),
  );

  const off: [number, number][] = [];
  const body: [number, number][] = [];
  const top: [number, number][] = [];
  heights.forEach((height, column) => {
    for (let row = 0; row < rows; row++) {
      if (row >= height) off.push([column, row]);
      else if (row === height - 1 || column === active) top.push([column, row]);
      else body.push([column, row]);
    }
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
      <div aria-hidden className="relative w-12 shrink-0 text-text-muted tabular-nums">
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
            <path className="stroke-accent/45" d={dots(body, rows)} />
            <path className="stroke-accent" d={dots(top, rows)} />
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
                className="pointer-events-none absolute top-0 z-1 flex gap-2 rounded-md border border-line bg-content px-2.5 py-1 whitespace-nowrap shadow-raised-soft"
                // Beside the column, on the side with more room.
                style={x < width / 2 ? { left: x + 10 } : { right: `calc(100% - ${x - 10}px)` }}
              >
                <span className="font-medium tabular-nums">{formatValue(peaks[shown].value)}</span>
                <span className="text-text-muted tabular-nums">{formatTime(peaks[shown].time)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {points
            .filter((_, i) => i % every === 0)
            .map(({ time, value }) => (
              <tr key={time}>
                <th scope="row">{formatTime(time)}</th>
                <td>{formatValue(value)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
