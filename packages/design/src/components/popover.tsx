import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";
import { popup } from "./popup-style";

/* Used as Popover.Root, Popover.Trigger and so on. */

type WithClassName<T> = Omit<T, "className"> & { className?: string };

/** A small panel beside its button, for a few controls. The page stays usable. */
export const Root = BasePopover.Root;

/** Takes the same props as Button. */
export function Trigger({ children, disabled, ...props }: ComponentProps<typeof Button>) {
  return (
    <BasePopover.Trigger disabled={disabled} render={<Button {...props} />}>
      {children}
    </BasePopover.Trigger>
  );
}

type PopoverContentProps = WithClassName<ComponentProps<typeof BasePopover.Popup>> &
  Pick<ComponentProps<typeof BasePopover.Positioner>, "side" | "align">;

/** Give it an aria-label. className sets the width. */
export function Content({
  side = "bottom",
  align = "start",
  className,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={4}
        collisionPadding={8}
        className="z-30"
      >
        <BasePopover.Popup
          className={twMerge(
            popup,
            "max-h-(--available-height) w-72 max-w-(--available-width) overflow-y-auto p-4",
            className,
          )}
          {...props}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

/** A Button that also closes the popover. */
export function Close({ children, disabled, ...props }: ComponentProps<typeof Button>) {
  return (
    <BasePopover.Close disabled={disabled} render={<Button {...props} />}>
      {children}
    </BasePopover.Close>
  );
}
