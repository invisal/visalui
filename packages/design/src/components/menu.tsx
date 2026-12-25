import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Checkmark16Regular } from "@fluentui/react-icons";
import type { ComponentProps, ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";
import { popup, popupItem } from "./popup-style";

/* Used as Menu.Root, Menu.Trigger and so on. */

type WithClassName<T> = Omit<T, "className"> & { className?: string };

/** A list of actions behind a button. To choose a value, use Select. */
export const Root = BaseMenu.Root;

/** Takes the same props as Button. */
export function Trigger({ children, disabled, ...props }: ComponentProps<typeof Button>) {
  return (
    <BaseMenu.Trigger disabled={disabled} render={<Button {...props} />}>
      {children}
    </BaseMenu.Trigger>
  );
}

type MenuContentProps = WithClassName<ComponentProps<typeof BaseMenu.Popup>> &
  Pick<ComponentProps<typeof BaseMenu.Positioner>, "side" | "align">;

export function Content({
  side = "bottom",
  align = "start",
  className,
  ...props
}: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side={side}
        align={align}
        sideOffset={4}
        collisionPadding={8}
        className="z-30 outline-none"
      >
        <BaseMenu.Popup
          className={twMerge(
            popup,
            "max-h-(--available-height) min-w-44 max-w-(--available-width) overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

type MenuItemProps = WithClassName<ComponentProps<typeof BaseMenu.Item>> & {
  /** 16px. Give every item in a menu one, or none, so the labels line up. */
  icon?: ReactNode;
  /** At the end of the row, such as a keyboard shortcut. */
  trailing?: ReactNode;
  /** For actions that delete something. Put them last, after a separator. */
  danger?: boolean;
};

/** Add "…" to the label if it opens a dialog first. */
export function Item({
  icon,
  trailing,
  danger,
  className,
  children,
  ...props
}: MenuItemProps) {
  return (
    <BaseMenu.Item
      className={twMerge(
        popupItem,
        danger ? "text-danger-text data-highlighted:bg-danger-text/10" : "[&>svg]:text-text-muted",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing && <span className="pl-4 text-text-muted">{trailing}</span>}
    </BaseMenu.Item>
  );
}

/** Turns something on or off. The menu stays open, to change several at once. */
export function CheckboxItem({
  className,
  children,
  ...props
}: WithClassName<ComponentProps<typeof BaseMenu.CheckboxItem>>) {
  return (
    <BaseMenu.CheckboxItem className={twMerge(popupItem, className)} {...props}>
      <span className="grid size-4 shrink-0 place-items-center">
        <BaseMenu.CheckboxItemIndicator className="grid">
          <Checkmark16Regular />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </BaseMenu.CheckboxItem>
  );
}

export function Separator() {
  return <BaseMenu.Separator className="mx-2 my-1 h-px bg-line" />;
}
