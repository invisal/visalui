import { Field as BaseField } from "@base-ui/react/field";
import { createContext, useContext, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";

/* Shared by Checkbox, Radio and Switch. */

export type ChoiceProps = {
  /** The label, also a place to press. Without one, give it an aria-label. */
  children?: ReactNode;
  /** Help under the label. */
  description?: ReactNode;
  /** Applies to the control and its label together. */
  className?: string;
};

/** Whether there is a Field.Root around it. */
export const InField = createContext(false);

/** Off is an outline, like Input, as it is waiting to be filled in. On is solid, like Button. */
export const box =
  "relative shrink-0 bg-content inset-ring inset-ring-text/40 outline-none data-checked:bg-primary data-checked:inset-ring-0 data-indeterminate:bg-primary data-indeterminate:inset-ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-invalid:inset-ring-danger-text";

export function Choice({
  control,
  controlLast,
  description,
  className,
  children,
}: ChoiceProps & { control: ReactNode; controlLast?: boolean }) {
  // The label needs a field. On its own, this is one.
  const Item = useContext(InField) ? BaseField.Item : BaseField.Root;
  // Padding and not a gap, so there is nowhere between the two to miss.
  const space = controlLast ? "pr-4" : "pl-2";
  return (
    <Item
      className={twMerge(
        "flex min-w-0 items-start has-data-disabled:opacity-50 pointer-coarse:py-2.5",
        controlLast && "flex-row-reverse",
        className,
      )}
    >
      {control}
      {children && (
        <div className={twMerge("min-w-0", controlLast && "flex-1")}>
          <BaseField.Label className={twMerge("block select-none", space)}>
            {children}
          </BaseField.Label>
          {description && (
            <BaseField.Description className={twMerge("text-text-muted", space)}>
              {description}
            </BaseField.Description>
          )}
        </div>
      )}
    </Item>
  );
}
