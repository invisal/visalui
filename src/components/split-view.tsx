import { ArrowLeft20Regular } from "@fluentui/react-icons";
import { useEffect, useRef, useState, type ComponentProps } from "react";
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

/** Panes share the space equally. For a fixed one, pass "w-80 flex-none". */
export function SplitViewPane({
  className,
  ...props
}: ComponentProps<"section">) {
  return (
    <section
      tabIndex={-1}
      className={twMerge(
        "flex min-w-0 flex-1 flex-col border-line outline-none not-first:border-l",
        className,
      )}
      {...props}
    />
  );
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
