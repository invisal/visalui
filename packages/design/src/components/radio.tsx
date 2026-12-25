import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { box, Choice, type ChoiceProps } from "./choice";

type RadioGroupProps = Omit<ComponentProps<typeof BaseRadioGroup>, "className"> & {
  className?: string;
};

/** Picks one of a few, all in view. With more than about five, use Select. */
export function RadioGroup({ className, ...props }: RadioGroupProps) {
  return (
    <BaseRadioGroup
      className={twMerge("flex flex-col gap-2 pointer-coarse:gap-0", className)}
      {...props}
    />
  );
}

type RadioProps = Omit<ComponentProps<typeof BaseRadio.Root>, keyof ChoiceProps> & ChoiceProps;

export function Radio({ children, description, className, ...props }: RadioProps) {
  return (
    <Choice
      description={description}
      className={className}
      control={
        <BaseRadio.Root className={`${box} mt-0.5 grid size-4 place-items-center rounded-full`} {...props}>
          <BaseRadio.Indicator className="size-1.5 rounded-full bg-on-primary" />
        </BaseRadio.Root>
      }
    >
      {children}
    </Choice>
  );
}
