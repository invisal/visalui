import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { popup } from "./popup-style";

/* Used as ContextMenu.Root, ContextMenu.Trigger and so on. */

/**
 * A menu that opens where something is right-clicked, or pressed for long on a
 * touch screen. Keep every action reachable another way too, as nothing shows
 * that the menu is there.
 */
export const Root = BaseContextMenu.Root;

/** The area that opens the menu. A div, or what render gives it. */
export function Trigger(props: ComponentProps<typeof BaseContextMenu.Trigger>) {
  return <BaseContextMenu.Trigger {...props} />;
}

type ContextMenuContentProps = Omit<ComponentProps<typeof BaseContextMenu.Popup>, "className"> & {
  className?: string;
};

export function Content({ className, ...props }: ContextMenuContentProps) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner collisionPadding={8} className="z-30 outline-none">
        <BaseContextMenu.Popup
          className={twMerge(
            popup,
            "max-h-(--available-height) min-w-44 max-w-(--available-width) overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

// The same items as in a Menu.
export { CheckboxItem, Item, Separator } from "./menu";
