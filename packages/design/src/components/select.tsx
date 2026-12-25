import { Select as BaseSelect } from "@base-ui/react/select";
import { Checkmark16Regular, ChevronDown16Regular } from "@fluentui/react-icons";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { popup, popupItem } from "./popup-style";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

type SelectProps<T extends string> = Omit<
  ComponentProps<"button">,
  "value" | "defaultValue" | "children" | "type" | "form"
> & {
  options: readonly SelectOption<T>[];
  value?: T | null;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Shown until something is chosen. */
  placeholder?: string;
  /** For forms. */
  name?: string;
  required?: boolean;
};

/** Chooses one value from a list. Goes in a Field.Root. Without one, give it an aria-label. */
export function Select<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  name,
  required,
  disabled,
  className,
  ...props
}: SelectProps<T>) {
  return (
    <BaseSelect.Root<T>
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (next !== null) onValueChange?.(next);
      }}
      name={name}
      required={required}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        className={twMerge(
          // Looks like Input, as they share forms.
          "flex h-8 pointer-coarse:h-10 w-full min-w-0 items-center gap-2 rounded-md bg-content pr-2 pl-3 text-left inset-ring inset-ring-text/30 select-none",
          "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent aria-invalid:inset-ring-danger-text",
          "data-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <BaseSelect.Value
          placeholder={placeholder}
          className="min-w-0 flex-1 truncate data-placeholder:text-text-muted"
        />
        <BaseSelect.Icon className="shrink-0 text-text-muted">
          <ChevronDown16Regular className="block" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-30 outline-none"
        >
          <BaseSelect.Popup
            className={twMerge(
              popup,
              "max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width) max-w-(--available-width) overflow-y-auto p-1",
            )}
          >
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={popupItem}
                >
                  <BaseSelect.ItemText className="min-w-0 flex-1 truncate">
                    {option.label}
                  </BaseSelect.ItemText>
                  <span className="grid size-4 shrink-0 place-items-center">
                    <BaseSelect.ItemIndicator className="grid">
                      <Checkmark16Regular />
                    </BaseSelect.ItemIndicator>
                  </span>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
