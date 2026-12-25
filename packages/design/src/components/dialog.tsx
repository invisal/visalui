import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  Children,
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";
import { popup } from "./popup-style";

/* Used as Dialog.Root, Dialog.Trigger and so on. */

type ButtonProps = ComponentProps<typeof Button>;

/** false keeps the dialog open. So does a message, which Dialog.Body shows. */
export type ActionResult = void | boolean | string;

type RootProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** After it has faded out. */
  onClosed?: () => void;
  /**
   * Runs on Dialog.Submit, or Enter in a field, with the fields by their name.
   * The dialog closes when it is done, and waits if it is async.
   */
  onAction?: (data: FormData) => ActionResult | Promise<ActionResult>;
  /** Whether a click outside closes it. Not with onAction, to keep what was typed. */
  closeOnClickOutside?: boolean;
  children?: ReactNode;
};

const DialogContext = createContext({
  pending: false,
  error: "",
  clearError: () => {},
  submit: (_event: FormEvent<HTMLFormElement>) => {},
});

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
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const setOpen = (next: boolean) => {
    if (next) setError("");
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React also sends it to a form that the dialog was opened from.
    event.stopPropagation();
    if (pending || !onAction) return;
    setPending(true);
    setError("");
    try {
      const result = await onAction(new FormData(event.currentTarget));
      if (typeof result === "string") setError(result);
      else if (result !== false) setOpen(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <DialogContext value={{ pending, error, clearError: () => setError(""), submit }}>
      <BaseDialog.Root
        open={open ?? ownOpen}
        onOpenChange={(next) => {
          if (!pending) setOpen(next);
        }}
        onOpenChangeComplete={(next) => {
          if (!next) onClosed?.();
        }}
        disablePointerDismissal={!closeOnClickOutside}
      >
        {children}
      </BaseDialog.Root>
    </DialogContext>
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

/** Holds a Title, a Body and a Footer. If it is too long for the screen, it scrolls. */
export function Content({ className, children, ...props }: ContentProps) {
  const { submit, clearError } = useContext(DialogContext);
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
          <form
            onSubmit={submit}
            onChange={clearError}
            className="not-has-data-dialog-footer:pb-5"
          >
            {children}
          </form>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

/** Every dialog needs one. Screen readers say it when the dialog opens. */
export function Title({ className, ...props }: ComponentProps<"h2">) {
  return (
    <BaseDialog.Title className={twMerge("px-5 pt-5 font-semibold", className)} {...props} />
  );
}

/** Spaces out its children, and shows the message from onAction after them. */
export function Body({ className, children, ...props }: ComponentProps<"div">) {
  const { error } = useContext(DialogContext);
  return (
    <div
      className={twMerge(
        "flex flex-col gap-4 px-5 pt-4 has-[>[data-dialog-description]:first-child]:pt-2",
        className,
      )}
      {...props}
    >
      {children}
      {error && (
        <p role="alert" className="text-danger-text">
          {error}
        </p>
      )}
    </div>
  );
}

/** Goes first in the Body. Screen readers say it after the title. */
export function Description({ className, ...props }: ComponentProps<"p">) {
  return (
    <BaseDialog.Description
      data-dialog-description=""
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
  );
}

/** A Button that closes the dialog, such as "Cancel". */
export function Close({ children, disabled, ...props }: ButtonProps) {
  const { pending } = useContext(DialogContext);
  return (
    <BaseDialog.Close disabled={disabled || pending} render={<Button {...props} />}>
      {children}
    </BaseDialog.Close>
  );
}

/** The main Button. It runs onAction, and dims until that is done. */
export function Submit({ className, ...props }: Omit<ButtonProps, "type">) {
  const { pending } = useContext(DialogContext);
  return (
    <Button
      type="submit"
      variant="primary"
      // Not disabled, which would lose the focus.
      aria-disabled={pending}
      className={twMerge("aria-disabled:opacity-50", className)}
      {...props}
    />
  );
}
