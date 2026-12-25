import { Search20Regular } from "@fluentui/react-icons";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

/** Always give it a label, or an aria-label when there is no room for one. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={twMerge(
        "h-8 w-full min-w-0 rounded-md bg-content px-3 inset-ring inset-ring-text/15",
        "placeholder:text-text-muted placeholder:opacity-100",
        "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent",
        "aria-invalid:inset-ring-danger-text",
        "disabled:opacity-50",
        // iPhones zoom the page when a focused input has text under 16px.
        "pointer-coarse:text-base",
        className,
      )}
      {...props}
    />
  );
}

/** In a sidebar, the icon and text line up with the items below. className sets the width. */
export function SearchInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className={twMerge("relative shrink-0", className)}>
      <Search20Regular
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-2 text-text-muted"
      />
      <Input
        type="search"
        className="pl-9.5 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
    </div>
  );
}
