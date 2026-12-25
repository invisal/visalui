import { useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import * as Dialog from "./dialog";

type ConfirmOptions = {
  title: string;
  description?: ReactNode;
  /** Say what it does, such as "Delete" and not "OK". */
  action: string;
  cancel?: string;
  /** For actions that delete something. */
  danger?: boolean;
};

function Question({
  title,
  description,
  action,
  cancel = "Cancel",
  danger,
  onAnswer,
  onClosed,
}: ConfirmOptions & { onAnswer: (yes: boolean) => void; onClosed: () => void }) {
  const [open, setOpen] = useState(true);
  const yes = useRef(false);
  const main = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onAnswer(yes.current);
      }}
      onAction={() => {
        yes.current = true;
      }}
      onClosed={onClosed}
      closeOnClickOutside
    >
      {/* Enter should answer a harmless question, but not delete something. */}
      <Dialog.Content initialFocus={danger ? undefined : main}>
        <Dialog.Title plain>{title}</Dialog.Title>
        {description && (
          <Dialog.Body className="pt-2">
            <Dialog.Description>{description}</Dialog.Description>
          </Dialog.Body>
        )}
        <Dialog.Footer>
          <Dialog.Close>{cancel}</Dialog.Close>
          <Dialog.Submit ref={main} variant={danger ? "danger" : "primary"}>
            {action}
          </Dialog.Submit>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

/**
 * Asks a yes or no question from anywhere, such as a menu item:
 * `if (await confirm({ title: "Delete blog?", action: "Delete", danger: true }))`
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const root = createRoot(document.createElement("div"));
    root.render(
      <Question
        {...options}
        onAnswer={resolve}
        // Not while React is still busy with it.
        onClosed={() => setTimeout(() => root.unmount())}
      />,
    );
  });
}
