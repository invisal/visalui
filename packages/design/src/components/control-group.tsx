import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

/**
 * Joins controls into one: buttons, or an Input or Select with a button. Only the
 * outer corners stay round. It is as wide as its content, and className sets a width.
 */
export function ControlGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      className={twMerge(
        // isolate keeps the z-index of the focused control inside the group.
        "isolate inline-flex max-w-full align-middle",
        "*:rounded-none",
        // "of" counts only the controls. A Select puts a hidden input beside its button,
        // and an open Menu puts hidden elements around its own.
        "[&>*:nth-child(1_of_:is(button,input,select,textarea,a):not([type=hidden],[aria-hidden]))]:rounded-l-md",
        "[&>*:nth-last-child(1_of_:is(button,input,select,textarea,a):not([type=hidden],[aria-hidden]))]:rounded-r-md",
        // Neighbours share one line.
        "[&>*:not(:nth-child(1_of_:is(button,input,select,textarea,a):not([type=hidden],[aria-hidden])))]:-ml-px",
        // Two solid buttons have no edge of their own to tell them apart. Not in the
        // dark theme, where the dark rim of every raised button is that edge already.
        "not-dark:[&>[data-variant=primary]~[data-variant=primary]]:border-l [&>[data-variant=primary]~[data-variant=primary]]:border-on-primary/35",
        "not-dark:[&>[data-variant=danger]~[data-variant=danger]]:border-l [&>[data-variant=danger]~[data-variant=danger]]:border-on-danger/35",
        // The focus outline is not covered by the next control.
        "*:focus-visible:z-1",
        className,
      )}
      {...props}
    />
  );
}
