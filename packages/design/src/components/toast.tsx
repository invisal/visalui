import { Toast as BaseToast } from "@base-ui/react/toast";
import { Dismiss16Regular, ErrorCircle16Regular } from "@fluentui/react-icons";
import { useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

type ToastOptions = {
  /** The label of its button, such as "Undo". */
  action?: string;
  /** Runs when that is pressed, and closes the toast. If it fails, a new one says so. */
  onAction?: () => unknown;
  /** In milliseconds. It waits while someone points at it. 0 stays until closed. */
  timeout?: number;
};

const manager = BaseToast.createToastManager();
let mounted: Promise<void> | undefined;
let count = 0;

/**
 * A place for them, made with the first one. Screen readers only say what is
 * added to a place they already know, so the first one waits a moment.
 */
function mount() {
  mounted ??= new Promise((resolve) => {
    createRoot(document.createElement("div")).render(
      <BaseToast.Provider toastManager={manager}>
        <Toasts onReady={resolve} />
      </BaseToast.Provider>,
    );
  });
  return mounted;
}

function show(
  message: string,
  { action, onAction, timeout }: ToastOptions,
  error: boolean,
) {
  // The same error twice is one toast, as one lost connection can fail many things.
  const id = error ? `error:${message}` : `toast:${++count}`;
  const close = () => void mount().then(() => manager.close(id));
  const run = async () => {
    close();
    try {
      await onAction?.();
    } catch (thrown) {
      toast.error("Something went wrong. Try again.");
      reportError(thrown);
    }
  };
  void mount().then(() =>
    manager.add({
      id,
      title: message,
      type: error ? "error" : undefined,
      priority: error ? "high" : "low",
      timeout: timeout ?? (error ? 0 : action ? 8000 : 5000),
      actionProps: action ? { children: action, onClick: run } : undefined,
    }),
  );
  return close;
}

/**
 * Says what just happened, from anywhere, such as a menu item:
 * `toast("Moved to Archive", { action: "Undo", onAction: () => moveBack() })`
 * It returns a function that closes it.
 */
export function toast(message: string, options: ToastOptions = {}) {
  return show(message, options, false);
}

/** Something failed after its form or dialog was gone. It stays until closed. */
toast.error = (message: string, options: ToastOptions = {}) =>
  show(message, options, true);

function Toasts({ onReady }: { onReady: () => void }) {
  const { toasts } = BaseToast.useToastManager();
  useEffect(() => {
    const wait = setTimeout(onReady, 50);
    return () => clearTimeout(wait);
  }, [onReady]);
  return (
    <BaseToast.Portal>
      {/* On the left, away from the main buttons of dialogs and pages. */}
      <BaseToast.Viewport className="fixed bottom-4 left-4 z-40 flex w-max max-w-[calc(100vw-2rem)] flex-col-reverse items-start gap-2 outline-none max-sm:right-4 max-sm:w-auto max-sm:items-stretch">
        {toasts.map((item) => (
          <BaseToast.Root
            key={item.id}
            toast={item}
            swipeDirection={["left", "down"]}
            className={twMerge(
              "flex max-w-sm overflow-hidden rounded-lg bg-popup text-text shadow-popup select-none max-sm:max-w-none dark:bg-content",
              "[transform:translate(var(--toast-swipe-movement-x),var(--toast-swipe-movement-y))] transition duration-150 data-swiping:duration-0 motion-reduce:transition-none",
              "data-ending-style:opacity-0 data-starting-style:[transform:translateY(8px)] data-starting-style:opacity-0 data-limited:hidden",
              "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            )}
          >
            <BaseToast.Content className="flex min-h-12 min-w-0 flex-1">
              <div className="flex min-w-0 flex-1 gap-2 self-center px-4 py-3">
                {item.type === "error" && (
                  <ErrorCircle16Regular
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-danger-text"
                  />
                )}
                <BaseToast.Title
                  render={<p />}
                  className={twMerge(
                    "min-w-0 break-words",
                    item.type === "error" && "text-danger-text",
                  )}
                />
              </div>
              {item.actionProps && (
                <Cell>
                  <BaseToast.Action render={<Button />} />
                </Cell>
              )}
              {item.timeout === 0 && (
                <Cell>
                  <BaseToast.Close
                    aria-label="Close"
                    render={<Button variant="ghost" size="icon" />}
                  >
                    <Dismiss16Regular />
                  </BaseToast.Close>
                </Cell>
              )}
            </BaseToast.Content>
          </BaseToast.Root>
        ))}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
}

/** Like the cells of a dialog's footer. */
function Cell({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center border-l border-line bg-sidebar p-2 dark:border-text/16 dark:bg-popup">
      {children}
    </div>
  );
}
