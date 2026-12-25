import { Form as BaseForm } from "@base-ui/react/form";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

/* Used as Form.Root, Form.Footer and Form.Submit. */

/**
 * Nothing when it worked. Otherwise a message, or messages by the name of their
 * field, such as { name: "This name is taken." }. false fails without one.
 * If it throws, the form says that something went wrong.
 */
export type ActionResult = void | boolean | string | Record<string, string>;
export type Action = (data: FormData) => ActionResult | Promise<ActionResult>;

type FormState = {
  pending: boolean;
  /** About the form as a whole. Fields show their own. */
  error: string;
  fieldErrors: Record<string, string>;
  /** Whether there is an onAction to run. */
  active: boolean;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  clearError: () => void;
};

export const FormContext = createContext<FormState>({
  pending: false,
  error: "",
  fieldErrors: {},
  active: false,
  submit: (event) => event.preventDefault(),
  clearError: () => {},
});

const none = {};

/** Runs onAction one at a time and keeps what it returned. Dialog uses it too. */
export function useAction(onAction?: Action, onDone?: () => void): FormState {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>(none);
  return {
    pending,
    error,
    fieldErrors,
    active: !!onAction,
    clearError: () => setError(""),
    submit: async (event) => {
      event.preventDefault();
      // React also sends it to a form that a dialog was opened from.
      event.stopPropagation();
      if (pending || !onAction) return;
      setPending(true);
      setError("");
      try {
        const result = await onAction(new FormData(event.currentTarget));
        if (typeof result === "string") setError(result);
        // This also moves the focus to the first of them.
        else if (typeof result === "object") setFieldErrors(result);
        else if (result !== false) onDone?.();
      } catch (thrown) {
        // Its own text is for developers, so that goes to the console.
        setError("Something went wrong. Try again.");
        reportError(thrown);
      } finally {
        setPending(false);
      }
    },
  };
}

type FormElementProps = Omit<
  ComponentProps<typeof BaseForm>,
  "action" | "className" | "errors" | "onFormSubmit" | "onSubmit"
> & { className?: string };

/** The form element for Form.Root and Dialog.Content. */
export function FormElement({ onChange, className, ...props }: FormElementProps) {
  const { submit, clearError, fieldErrors } = useContext(FormContext);
  return (
    <BaseForm
      errors={fieldErrors}
      onSubmit={submit}
      onChange={(event) => {
        clearError();
        onChange?.(event);
      }}
      className={twMerge("group/form", className)}
      {...props}
    />
  );
}

export function FormError({ className }: { className?: string }) {
  const { error } = useContext(FormContext);
  if (!error) return null;
  return (
    <p role="alert" className={twMerge("text-danger-text", className)}>
      {error}
    </p>
  );
}

/**
 * Spaces out its fields. A dialog that is one form has onAction on Dialog.Root
 * instead. For several forms in a dialog, leave that out and use these.
 */
export function Root({
  onAction,
  className,
  children,
  ...props
}: FormElementProps & {
  /** Runs on Form.Submit, or Enter in a field, with the fields by their name. */
  onAction: Action;
}) {
  return (
    <FormContext value={useAction(onAction)}>
      <FormElement className={twMerge("flex flex-col gap-4", className)} {...props}>
        {children}
        {/* The Footer has its own place for it. */}
        <FormError className="group-has-data-form-footer/form:hidden" />
      </FormElement>
    </FormContext>
  );
}

/** The buttons. Shows the message from onAction above them. */
export function Footer({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div data-form-footer="" className="flex flex-col gap-4">
      <FormError />
      <div className={twMerge("flex gap-2", className)} {...props}>
        {children}
      </div>
    </div>
  );
}

/** The main Button. It runs onAction, and dims until that is done. */
export function Submit({
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "type">) {
  const { pending } = useContext(FormContext);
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
