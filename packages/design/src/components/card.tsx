import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

/**
 * A frame that sets something apart from the page: a list of settings, a chart, a
 * grid. Only the frame. What is inside brings its own padding, and divide-y puts
 * lines between rows. Content is cut at the round corners.
 */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={twMerge(
        "overflow-hidden rounded-lg border border-line-strong bg-content shadow-xs",
        className,
      )}
      {...props}
    />
  );
}
