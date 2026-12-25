import { useEffect, useState } from "react";
import { Button } from "../components/button";
import type { FlushStatus } from "./flush-scene";
import { PixelBanner } from "./pixel-banner";

/* Preview only: a made-up backend, and controls to try each situation. */

/** Seconds between each kind of event. */
const activities = {
  Busy: { write: 7, fetch: 1.5, flush: 45 },
  Quiet: { write: 20, fetch: 8, flush: 60 },
  "Only reads": { write: 0, fetch: 1.5, flush: 0 },
  Idle: { write: 0, fetch: 0, flush: 0 },
};
type Activity = keyof typeof activities;
const names = Object.keys(activities) as Activity[];

const write = (status: FlushStatus): FlushStatus => ({
  ...status,
  stashBytes: status.stashBytes + (45 + Math.round(Math.random() * 20)) * 1024,
  lastActive: Date.now(),
});
const fetchBack = (status: FlushStatus): FlushStatus => ({
  ...status,
  fetches: status.fetches + 1,
  lastActive: Date.now(),
});
/** An empty stash is skipped. */
const flush = (status: FlushStatus): FlushStatus =>
  status.stashBytes ? { ...status, stashBytes: 0, lastFlush: Date.now() } : status;

export function FlushDemo() {
  const [activity, setActivity] = useState<Activity>("Busy");
  const [status, setStatus] = useState<FlushStatus>(() => ({
    stashBytes: 238 * 1024,
    lastFlush: Date.now(),
    fetches: 0,
    lastActive: Date.now(),
  }));

  useEffect(() => {
    const every = activities[activity];
    const timers = [
      every.write && setInterval(() => setStatus(write), every.write * 1000),
      every.fetch && setInterval(() => setStatus(fetchBack), every.fetch * 1000),
      every.flush && setInterval(() => setStatus(flush), every.flush * 1000),
    ];
    return () => timers.forEach((timer) => timer && clearInterval(timer));
  }, [activity]);

  return (
    <>
      <PixelBanner status={status} />
      <div className="fixed right-6 bottom-6 z-10 flex gap-1 rounded-lg border border-line bg-content p-1">
        <div role="group" aria-label="Activity" className="flex border-r border-line pr-1">
          {names.map((name) => (
            <Button
              key={name}
              size="sm"
              variant="ghost"
              aria-pressed={name === activity}
              className="aria-pressed:bg-selected aria-pressed:text-text"
              onClick={() => {
                setActivity(name);
                if (name === "Busy" || name === "Quiet") setStatus(write);
                if (name === "Only reads") setStatus((status) => fetchBack(flush(status)));
                if (name === "Idle")
                  setStatus((status) => ({
                    ...flush(status),
                    lastActive: Date.now() - 12 * 60_000,
                  }));
              }}
            >
              {name}
            </Button>
          ))}
        </div>
        <Button size="sm" variant="ghost" onClick={() => setStatus(flush)}>
          Flush now
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setStatus(fetchBack)}>
          Fetch now
        </Button>
      </div>
    </>
  );
}
