import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentProps } from "react";
import { box, Choice, type ChoiceProps } from "./choice";

type SwitchProps = Omit<ComponentProps<typeof BaseSwitch.Root>, keyof ChoiceProps> & ChoiceProps;

/**
 * Turns something on or off at once. If it waits for a Save button, use
 * Checkbox. It goes at the end of the row, so a list of them lines up.
 */
export function Switch({ children, description, className, ...props }: SwitchProps) {
  return (
    <Choice
      controlLast
      description={description}
      className={className}
      control={
        <BaseSwitch.Root className={`${box} mt-px flex h-4.5 w-8 items-center rounded-full px-0.75`} {...props}>
          <BaseSwitch.Thumb className="size-3 rounded-full bg-text/50 transition-transform duration-150 data-checked:translate-x-3.5 data-checked:bg-on-primary motion-reduce:transition-none" />
        </BaseSwitch.Root>
      }
    >
      {children}
    </Choice>
  );
}
