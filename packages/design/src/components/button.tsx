import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

const pressed = "active:translate-y-px active:shadow-none";

const variants = {
  primary: `bg-primary text-on-primary shadow-raised hover:bg-primary-hover ${pressed}`,
  secondary: `bg-control inset-ring inset-ring-control-line shadow-raised-soft hover:bg-control-hover data-popup-open:bg-control-hover ${pressed}`,
  ghost: "text-text-muted hover:bg-text/5 hover:text-text active:bg-text/10 data-popup-open:bg-text/5 data-popup-open:text-text",
  danger: `bg-danger text-on-danger shadow-raised hover:bg-danger-hover ${pressed}`,
};

// Taller on touch screens. Input and Select match md.
const sizes = {
  sm: "h-7 px-2.5 text-xs pointer-coarse:h-9 pointer-coarse:px-3",
  md: "h-8 px-3 pointer-coarse:h-10",
  /** Square, for a single icon. Give the button an aria-label. Touch reaches past its edge. */
  icon: "size-8 pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1",
  /** As tall as sm. Fits in a table row or a tab bar. */
  "icon-sm": "size-7 pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      // For ControlGroup, which draws a line between two solid buttons.
      data-variant={variant}
      className={twMerge(
        "inline-flex shrink-0 align-middle items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&>svg]:size-4 [&>svg]:shrink-0",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
