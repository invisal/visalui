import { Field as BaseField } from "@base-ui/react/field";
import { ErrorCircle16Regular } from "@fluentui/react-icons";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { InField } from "./choice";

/* Used as Field.Root, Field.Label and Field.Description. */

type WithClassName<T> = Omit<T, "className"> & { className?: string };

/**
 * One control with its label. It links them, and shows what is wrong under the
 * control: a missing required value, the message from validate, or the one that
 * onAction returned for its name.
 */
export function Root({
  error,
  className,
  children,
  ...props
}: WithClassName<ComponentProps<typeof BaseField.Root>> & {
  /** Only if you check it yourself. Forms fill this in. */
  error?: string;
}) {
  return (
    <BaseField.Root
      invalid={error ? true : undefined}
      className={twMerge("flex min-w-0 flex-col gap-1.5", className)}
      {...props}
    >
      <InField value={true}>{children}</InField>
      <BaseField.Error
        match={error ? true : undefined}
        render={({ children, ...error }) => (
          <div {...error} className="flex gap-1.5 text-danger-text">
            {/* So it does not rely on the color alone. */}
            <ErrorCircle16Regular aria-hidden="true" className="mt-0.5 shrink-0" />
            <div className="min-w-0">{children}</div>
          </div>
        )}
        // Even undefined children would replace the form's own message.
        {...(error && { children: error })}
      />
    </BaseField.Root>
  );
}

export function Label({
  className,
  ...props
}: WithClassName<ComponentProps<typeof BaseField.Label>>) {
  return <BaseField.Label className={twMerge("w-fit font-medium", className)} {...props} />;
}

/** Help that is always there. Keep it to one short sentence. */
export function Description({
  className,
  ...props
}: WithClassName<ComponentProps<typeof BaseField.Description>>) {
  return (
    <BaseField.Description className={twMerge("text-text-muted", className)} {...props} />
  );
}
