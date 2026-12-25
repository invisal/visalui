import { Slider as BaseSlider } from "@base-ui/react/slider";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

type SliderProps = Omit<
  ComponentProps<"div">,
  "value" | "defaultValue" | "children" | "onChange"
> &
  Pick<
    BaseSlider.Root.Props<number>,
    | "value"
    | "defaultValue"
    | "min"
    | "max"
    | "step"
    | "largeStep"
    | "name"
    | "disabled"
    | "onValueChange"
    | "onValueCommitted"
  > & {
    /** The value as people read it, such as "4 GB". Also what screen readers say. */
    formatValue?: (value: number) => string;
  };

/**
 * Picks a number where being close is enough. For an exact one, use Input.
 * onValueChange runs all the way through a drag, and onValueCommitted once at its
 * end, so save there. Goes in a Field.Root. Without one, give it an aria-label.
 */
export function Slider({
  min = 0,
  max = 100,
  step = 1,
  largeStep = step * 10,
  formatValue = String,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  ...props
}: SliderProps) {
  return (
    <BaseSlider.Root
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      // The thumb stops at the ends of the track. The other "edge" adds an inline script.
      thumbAlignment="edge-client-only"
      className={twMerge("flex w-full min-w-0 items-center gap-3 data-disabled:opacity-50", className)}
      {...props}
    >
      {/* As tall as Input, so there is more to press than the thin track. */}
      <BaseSlider.Control className="flex h-8 min-w-0 flex-1 touch-none items-center select-none pointer-coarse:h-10">
        <BaseSlider.Track className="h-1 w-full rounded-full bg-text/20">
          <BaseSlider.Indicator className="rounded-full bg-primary" />
          <BaseSlider.Thumb
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            getAriaValueText={(_, value) => formatValue(value)}
            // Its own color and shadow, as Button's hardly show on something this small.
            className="size-5 rounded-full bg-knob shadow-knob outline-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
      {/* Both ends are there but unseen, so the track keeps its length during a drag. */}
      <span aria-hidden="true" className="grid shrink-0 text-right whitespace-nowrap tabular-nums *:col-start-1 *:row-start-1">
        <span className="invisible">{formatValue(min)}</span>
        <span className="invisible">{formatValue(max)}</span>
        <BaseSlider.Value>{(_, [value]) => formatValue(value)}</BaseSlider.Value>
      </span>
    </BaseSlider.Root>
  );
}
