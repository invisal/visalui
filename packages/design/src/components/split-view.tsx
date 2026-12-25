import { ArrowLeft20Regular } from "@fluentui/react-icons";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

type SplitViewProps = ComponentProps<"div"> & {
  /**
   * For a list and the item opened from it. A small screen has room for one, so
   * this says which. Larger screens always show both. Give each its own URL, so
   * the phone's Back gesture also returns to the list.
   */
  showing?: "list" | "detail";
};

/** Puts panes side by side with a line between them. Fills LayoutContent. */
export function SplitView({ showing, className, ...props }: SplitViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [first] = useState(showing);
  const [moved, setMoved] = useState(false);
  if (!moved && showing !== first) setMoved(true);

  // The pane with the focus just went away, so move it to the one that came.
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!moved) return;
    const [list, detail] = ref.current!.children as unknown as HTMLElement[];
    const visible = (pane: HTMLElement) => pane.offsetParent !== null;
    if (showing === "detail" && !visible(list)) detail.focus();
    if (showing === "list" && !visible(detail)) opener.current?.focus();
  }, [moved, showing]);

  return (
    <div
      ref={ref}
      data-showing={showing}
      className={twMerge(
        "flex min-h-0 flex-1",
        showing && "max-md:[&>*]:w-full max-md:[&>*]:flex-1 max-md:[&>*]:border-l-0!",
        "max-md:data-[showing=detail]:[&>:first-child]:hidden",
        "max-md:data-[showing=list]:[&>:last-child]:hidden",
        // Going in comes from the right, going back from the left.
        moved &&
          "max-md:motion-safe:[&>*]:animate-sidebar-enter [&>:first-child]:[--sidebar-enter-from:-24px] [&>:last-child]:[--sidebar-enter-from:24px]",
        className,
      )}
      onFocusCapture={(event) => {
        if (ref.current?.firstElementChild?.contains(event.target))
          opener.current = event.target;
      }}
      {...props}
    />
  );
}

type SplitViewPaneProps = ComponentProps<"section"> & {
  /**
   * Drag the line after this pane to change its width. Double-click it to
   * reset. The pane next to it takes the rest, so give this to the list.
   */
  resizable?: boolean;
  /** In pixels, like minWidth and maxWidth. Only with resizable. */
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  /** Remembers the width in this browser under this name. */
  saveAs?: string;
};

/** What dragging always leaves for the pane next to it. */
const REST = 320;

/** Panes share the space equally. For a fixed one, pass "w-80 flex-none". */
export function SplitViewPane({
  resizable,
  defaultWidth = 320,
  minWidth = 240,
  maxWidth = 640,
  saveAs,
  className,
  style,
  children,
  ...props
}: SplitViewPaneProps) {
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(defaultWidth);
  const key = saveAs && `split-view:${saveAs}`;

  // Before the first paint, so it does not jump.
  useLayoutEffect(() => {
    const saved = resizable && key && Number(read(key));
    if (saved) setWidth(Math.min(maxWidth, Math.max(minWidth, saved)));
  }, [resizable, key, minWidth, maxWidth]);

  const resize = (to: number) => {
    const max = Math.min(maxWidth, ref.current!.parentElement!.offsetWidth - REST);
    const next = Math.round(Math.max(minWidth, Math.min(max, to)));
    setWidth(next);
    return next;
  };

  return (
    <section
      ref={ref}
      tabIndex={-1}
      className={twMerge(
        "flex min-w-0 flex-1 flex-col border-line outline-none not-first:border-l",
        resizable && "relative w-(--pane-width) flex-none",
        className,
      )}
      style={
        resizable
          ? ({
              // In a smaller window it gives way, and gets its width back after.
              "--pane-width": `max(${minWidth}px, min(${width}px, 100% - ${REST}px))`,
              ...style,
            } as CSSProperties)
          : style
      }
      {...props}
    >
      {children}
      {resizable && (
        <ResizeHandle
          label={props["aria-label"]}
          width={width}
          min={minWidth}
          max={maxWidth}
          current={() => ref.current!.offsetWidth}
          onResize={resize}
          onDone={(to) => key && write(key, to)}
          onReset={() => resize(defaultWidth)}
        />
      )}
    </section>
  );
}

function ResizeHandle({
  label,
  width,
  min,
  max,
  current,
  onResize,
  onDone,
  onReset,
}: {
  label?: string;
  width: number;
  min: number;
  max: number;
  current: () => number;
  onResize: (to: number) => number;
  onDone: (width: number) => void;
  onReset: () => number;
}) {
  const drag = useRef<{ from: number; width: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const stop = () => {
    if (drag.current) onDone(current());
    drag.current = null;
    setDragging(false);
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label ? `Resize ${label}` : "Resize"}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-dragging={dragging || undefined}
      className={twMerge(
        // It reaches to the right only, to stay clear of the list's scrollbar.
        "absolute inset-y-0 -right-2 z-10 w-2.25 cursor-col-resize touch-none select-none outline-none max-md:hidden pointer-coarse:-right-5 pointer-coarse:w-5.25",
        "after:absolute after:inset-y-0 after:left-0 after:w-0.75 after:transition-colors hover:after:bg-text/20 focus-visible:after:bg-accent data-dragging:after:bg-text/40",
      )}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { from: event.clientX, width: current() };
        setDragging(true);
      }}
      onPointerMove={(event) => {
        if (drag.current)
          onResize(drag.current.width + event.clientX - drag.current.from);
      }}
      onLostPointerCapture={stop}
      onDoubleClick={() => onDone(onReset())}
      onKeyDown={(event) => {
        const to = {
          ArrowLeft: current() - 16,
          ArrowRight: current() + 16,
          Home: min,
          End: max,
        }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        onDone(onResize(to));
      }}
    />
  );
}

// Reading or writing throws when the browser blocks storage.
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, width: number) {
  try {
    localStorage.setItem(key, String(width));
  } catch {
    // It still works until the page is closed.
  }
}

/** Goes first in the detail's header. Only on small screens. */
export function SplitViewBack({
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "children">) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Back"
      className={twMerge(
        "relative -ml-1 after:absolute after:-inset-1.5 md:hidden [&>svg]:size-5",
        className,
      )}
      {...props}
    >
      <ArrowLeft20Regular />
    </Button>
  );
}
