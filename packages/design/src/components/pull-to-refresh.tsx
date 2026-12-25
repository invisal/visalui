import { ArrowDown20Regular, SpinnerIos20Regular } from "@fluentui/react-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { toast } from "./toast";

/** Nothing when it worked, otherwise a message. If it throws, a toast says that something went wrong. */
export type Refresh = () => void | string | Promise<void | string>;

/** How far the content moves before letting go refreshes. */
const READY = 56;
const MAX = 96;

/** For touch. Goes directly inside the element that scrolls. LayoutBody does that. */
export function PullToRefresh({
  onRefresh,
  children,
}: {
  onRefresh: Refresh;
  children: ReactNode;
}) {
  const content = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(0);
  const [state, setState] = useState<"idle" | "pulling" | "refreshing">("idle");
  const latest = useRef(onRefresh);
  useEffect(() => {
    latest.current = onRefresh;
  });

  useEffect(() => {
    const scroller = content.current!.parentElement!;
    let start: { x: number; y: number } | null = null;
    let distance = 0;
    let pulling = false;
    let busy = false;

    const reset = () => {
      start = null;
      pulling = false;
      distance = 0;
      setY(0);
      setState("idle");
    };
    const refresh = async () => {
      try {
        const message = await latest.current();
        if (message) toast.error(message);
      } catch (thrown) {
        toast.error("Something went wrong. Try again.");
        reportError(thrown);
      }
    };
    const onStart = (event: TouchEvent) => {
      if (busy) return;
      if (event.touches.length > 1) return reset();
      const touch = event.touches[0];
      start = scroller.scrollTop <= 0 ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onMove = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.touches[0];
      const down = touch.clientY - start.y;
      if (!pulling) {
        const across = Math.abs(touch.clientX - start.x);
        if (!down && !across) return;
        // Decided by the first movement, as a scroll cannot be stopped once it began.
        if (down <= across || !event.cancelable) {
          start = null;
          return;
        }
        pulling = true;
        setState("pulling");
      }
      event.preventDefault();
      distance = Math.min(MAX, Math.max(0, down * 0.5));
      setY(distance);
    };
    const onEnd = async () => {
      if (!pulling) return;
      if (distance < READY) return reset();
      busy = true;
      start = null;
      pulling = false;
      setY(READY);
      setState("refreshing");
      // Long enough to see that something happened.
      await Promise.all([refresh(), new Promise((done) => setTimeout(done, 500))]);
      busy = false;
      reset();
    };
    const onCancel = () => {
      if (!busy) reset();
    };

    scroller.addEventListener("touchstart", onStart, { passive: true });
    // React's own onTouchMove is passive, so it could not stop the scroll.
    scroller.addEventListener("touchmove", onMove, { passive: false });
    scroller.addEventListener("touchend", onEnd);
    scroller.addEventListener("touchcancel", onCancel);
    return () => {
      scroller.removeEventListener("touchstart", onStart);
      scroller.removeEventListener("touchmove", onMove);
      scroller.removeEventListener("touchend", onEnd);
      scroller.removeEventListener("touchcancel", onCancel);
    };
  }, []);

  const progress = Math.min(1, y / READY);
  const ease =
    state !== "pulling" && "transition-all duration-200 ease-out motion-reduce:transition-none";
  return (
    <>
      {/* What is under the content, seen while it is pulled down. */}
      <div
        className={twMerge("absolute inset-x-0 top-0 overflow-hidden bg-sidebar text-text-muted", ease)}
        style={{ height: y }}
      >
        {state !== "idle" && (
          <div className="flex h-14 items-center justify-center" style={{ opacity: progress }}>
            {state === "refreshing" ? (
              <span role="status" aria-label="Refreshing">
                <SpinnerIos20Regular className="animate-spin" />
              </span>
            ) : (
              // Turns with the finger. Pointing up means it can be let go.
              <ArrowDown20Regular
                aria-hidden="true"
                style={{ transform: `rotate(${Math.max(0, progress - 0.5) * 360}deg)` }}
              />
            )}
          </div>
        )}
      </div>
      <div
        ref={content}
        className={twMerge(
          "relative bg-content",
          y > 0 &&
            "shadow-[0_-1px_0_var(--line-strong),0_-3px_10px_rgb(0_0_0/0.12)] dark:shadow-[0_-1px_0_var(--line-strong),0_-3px_10px_rgb(0_0_0/0.45)]",
          ease,
        )}
        style={{ transform: y ? `translateY(${y}px)` : undefined }}
      >
        {children}
      </div>
    </>
  );
}
