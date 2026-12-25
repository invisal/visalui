import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Checkmark12Filled, Subtract12Filled } from "@fluentui/react-icons";
import type { ComponentProps } from "react";
import { box, Choice, type ChoiceProps } from "./choice";

type CheckboxProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, keyof ChoiceProps> &
  ChoiceProps;

/** Agrees to something, or picks any number of things. It counts once the form is saved. */
export function Checkbox({ children, description, className, ...props }: CheckboxProps) {
  return (
    <Choice
      description={description}
      className={className}
      control={
        <BaseCheckbox.Root className={`${box} mt-0.5 grid size-4 place-items-center rounded-sm`} {...props}>
          <BaseCheckbox.Indicator className="grid text-on-primary">
            {props.indeterminate ? (
              <Subtract12Filled className="block" />
            ) : (
              <Checkmark12Filled className="block" />
            )}
          </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
      }
    >
      {children}
    </Choice>
  );
}
