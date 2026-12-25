import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

/** Puts panes side by side with a line between them. Fills LayoutContent. */
export function SplitView({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={twMerge("flex min-h-0 flex-1", className)} {...props} />
  );
}

/** Panes share the space equally. For a fixed one, pass "w-80 flex-none". */
export function SplitViewPane({
  className,
  ...props
}: ComponentProps<"section">) {
  return (
    <section
      className={twMerge(
        "flex min-w-0 flex-1 flex-col border-line not-first:border-l",
        className,
      )}
      {...props}
    />
  );
}
