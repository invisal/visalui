import { Field as BaseField } from "@base-ui/react/field";
import { Search20Regular } from "@fluentui/react-icons";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

// Flat, and the same as Select, as they share forms. Only buttons are raised.
const control = [
  "w-full min-w-0 rounded-md bg-content px-3 inset-ring inset-ring-text/30",
  "placeholder:text-text-muted placeholder:opacity-100",
  // As thick as the ring of a button, but drawn inside, so it never spills on a
  // neighbour in a ControlGroup.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
  "aria-invalid:inset-ring-danger-text aria-invalid:focus-visible:outline-danger-text",
  "disabled:opacity-50",
  // iPhones zoom the page when a focused input has text under 16px.
  "pointer-coarse:text-base",
];

/** Goes in a Field.Root. Without one, give it an aria-label. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return <BaseField.Control className={twMerge(control, "h-8 pointer-coarse:h-10", className)} {...props} />;
}

/** For more than one line. It grows with its text. */
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <BaseField.Control
      render={
        <textarea
          className={twMerge(
            control,
            "block field-sizing-content max-h-80 min-h-20 resize-none py-1.5",
            className,
          )}
          {...props}
        />
      }
    />
  );
}

/** In a sidebar, the icon and text line up with the items below. className sets the width. */
export function SearchInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className={twMerge("relative shrink-0", className)}>
      <Search20Regular
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-2 my-auto text-text-muted"
      />
      <Input
        type="search"
        className="pl-9.5 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
    </div>
  );
}
