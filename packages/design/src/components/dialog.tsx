import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  Children,
  useContext,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";
import { FormContext, FormElement, FormError, useAction, type Action } from "./form";
import { popup } from "./popup-style";

/* Used as Dialog.Root, Dialog.Trigger and so on. */

type ButtonProps = ComponentProps<typeof Button>;

export { Submit } from "./form";

type RootProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** After it has faded out. */
  onClosed?: () => void;
  /**
   * Runs on Dialog.Submit, or Enter in a field, with the fields by their name.
   * The dialog closes when it is done, and waits if it is async. It stays open
   * if this returns a message, or messages by field, and shows them.
   */
  onAction?: Action;
  /** Whether a click outside closes it. Not with onAction, to keep what was typed. */
  closeOnClickOutside?: boolean;
  children?: ReactNode;
};

/**
 * Stops everything else until it is answered, so keep it for short forms. For a
 * yes or no question, use confirm.
 */
export function Root({
  open,
  onOpenChange,
  onClosed,
  onAction,
  closeOnClickOutside = !onAction,
  children,
}: RootProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const setOpen = (next: boolean) => {
    if (next) form.clearError();
    setOwnOpen(next);
    onOpenChange?.(next);
  };
  const form = useAction(onAction, () => setOpen(false));

  return (
    <FormContext value={form}>
      <BaseDialog.Root
        open={open ?? ownOpen}
        onOpenChange={(next) => {
          if (!form.pending) setOpen(next);
        }}
        onOpenChangeComplete={(next) => {
          if (!next) onClosed?.();
        }}
        disablePointerDismissal={!closeOnClickOutside}
      >
        {children}
      </BaseDialog.Root>
    </FormContext>
  );
}

/** Takes the same props as Button. */
export function Trigger({ children, disabled, ...props }: ButtonProps) {
  return (
    <BaseDialog.Trigger disabled={disabled} render={<Button {...props} />}>
      {children}
    </BaseDialog.Trigger>
  );
}

type ContentProps = Omit<ComponentProps<typeof BaseDialog.Popup>, "className"> & {
  /** Sets the width, such as "max-w-lg". */
  className?: string;
};

/** Holds a Title, a Body and a Footer. One form, if Root has onAction. If it is too long for the screen, it scrolls. */
export function Content({ className, children, ...props }: ContentProps) {
  // Forms can't be inside each other, so without onAction there is room for more.
  const { active } = useContext(FormContext);
  const Element = active ? FormElement : "div";
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-30 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <BaseDialog.Viewport className="fixed inset-0 z-30 grid place-items-center p-4">
        <BaseDialog.Popup
          className={twMerge(
            popup,
            "max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto transition duration-150 data-starting-style:scale-98 data-starting-style:opacity-0 dark:bg-content",
            className,
          )}
          {...props}
        >
          <Element className="group/form not-has-data-dialog-footer:pb-5">
            {children}
          </Element>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

/** Every dialog needs one. Screen readers say it when the dialog opens. */
export function Title({
  plain,
  className,
  ...props
}: ComponentProps<"h2"> & {
  /** For a short question, which needs no heading above it. */
  plain?: boolean;
}) {
  return (
    <BaseDialog.Title
      className={twMerge(
        "mx-5 mt-5 font-semibold",
        !plain && "text-base",
        className,
      )}
      {...props}
    />
  );
}

/** Spaces out its children, and shows the message from onAction after them. */
export function Body({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-dialog-body=""
      className={twMerge(
        "flex flex-col gap-4 px-5 pt-4",
        className,
      )}
      {...props}
    >
      {children}
      <DialogError />
    </div>
  );
}

/** Not the errors of a form inside it, which shows its own. */
function DialogError({ className }: { className?: string }) {
  return useContext(FormContext).active ? <FormError className={className} /> : null;
}

/** Goes first in the Body. Screen readers say it after the title. */
export function Description({ className, ...props }: ComponentProps<"p">) {
  return (
    <BaseDialog.Description
      className={twMerge("text-text-muted", className)}
      {...props}
    />
  );
}

/**
 * The buttons, with the main one last. Each child gets its own cell, like in a
 * table. It stays in view while a long dialog scrolls.
 */
export function Footer({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <>
      {/* A short question has no Body to show it in. */}
      <DialogError className="mx-5 mt-4 group-has-data-dialog-body/form:hidden" />
      <div
        data-dialog-footer=""
        className={twMerge(
          "sticky bottom-0 mt-5 flex justify-end border-t border-line bg-sidebar dark:border-text/16 dark:bg-popup",
          // Like shadow-xs, but from the content onto the bar, so the content looks raised.
          "shadow-[inset_0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.2)]",
          className,
        )}
        {...props}
      >
        {Children.toArray(children).map((child, index) => (
          <div
            key={index}
            className="flex border-l border-line p-2 dark:border-text/16 max-sm:flex-1 max-sm:first:border-l-0 max-sm:[&>button]:flex-1"
          >
            {child}
          </div>
        ))}
      </div>
    </>
  );
}

/** A Button that closes the dialog, such as "Cancel". */
export function Close({ children, disabled, ...props }: ButtonProps) {
  const { pending } = useContext(FormContext);
  return (
    <BaseDialog.Close disabled={disabled || pending} render={<Button {...props} />}>
      {children}
    </BaseDialog.Close>
  );
}
