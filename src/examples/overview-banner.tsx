import { Ram16Regular, VehicleTruckProfile16Regular } from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { DotChart, type DotPoint } from "../components/dot-chart";
import { Tab, TabList, TabPanel, Tabs } from "../components/tabs";
import { FlushDemo } from "./flush-demo";

const limit = 8;
const step = 15_000;
const samples = 240;

/** Made up: queries come and go, and a cache grows until it is cleared. */
function memoryAt(time: number) {
  const minutes = time / 60_000;
  const noise = Math.abs(Math.sin(Math.floor(time / step) * 12.9898) * 43758.5453) % 1;
  const cache = ((minutes % 23) / 23) * 2.1;
  const queries = Math.max(0, Math.sin(minutes / 4.1) * Math.sin(minutes / 1.7)) * 1.9;
  return 2.3 + cache + queries + noise * 0.35;
}

function lastHour(): DotPoint[] {
  const end = Math.floor(Date.now() / step) * step;
  return Array.from({ length: samples }, (_, i) => {
    const time = end - (samples - 1 - i) * step;
    return { time, value: memoryAt(time) };
  });
}

const gigabytes = (value: number) => `${+value.toFixed(1)} GB`;
const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function MemoryChart() {
  const [points, setPoints] = useState(lastHour);
  useEffect(() => {
    const timer = setInterval(() => setPoints(lastHour()), step);
    return () => clearInterval(timer);
  }, []);
  const values = points.map(({ value }) => value);
  const summary = {
    Current: values[values.length - 1],
    Min: Math.min(...values),
    Peak: Math.max(...values),
  };
  return (
    // As tall as the activity view, so switching does not move the page.
    <div className="flex h-[177px] flex-col border-b border-line @min-[780px]:h-[253px]">
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 pb-2">
        <DotChart
          label={`Memory used in the last hour, out of ${limit} GB`}
          points={points}
          max={limit}
          formatValue={gigabytes}
          formatTime={(time) => clock.format(time)}
          className="min-h-0 flex-1"
        />
      </div>
      <div className="flex h-9 shrink-0 items-center justify-between border-t border-line whitespace-nowrap">
        <dl className="flex h-full">
          {Object.entries(summary).map(([name, value]) => (
            <div key={name} className="flex items-center gap-1.5 border-r border-line px-4">
              <dt className="text-text-muted">{name}</dt>
              <dd className="font-medium tabular-nums">{value.toFixed(1)} GB</dd>
            </div>
          ))}
        </dl>
        <p className="hidden px-4 text-text-muted @min-[440px]:block">Last hour</p>
      </div>
    </div>
  );
}

export function OverviewBanner() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-6">
      {/* The card has its own bottom edge, so the view's line is tucked under it. */}
      <div className="overflow-hidden rounded-lg border border-line-strong shadow-xs [&_[role=tabpanel]>:first-child]:-mb-px">
        <Tabs defaultValue="memory" className="@container flex-none">
          <TabList aria-label="Overview">
            <Tab value="memory" icon={<Ram16Regular />} label="Memory" />
            <Tab
              value="activity"
              icon={<VehicleTruckProfile16Regular />}
              label="Activity"
            />
          </TabList>
          <TabPanel value="memory">
            <MemoryChart />
          </TabPanel>
          <TabPanel value="activity">
            <FlushDemo />
          </TabPanel>
        </Tabs>
      </div>
    </div>
  );
}
