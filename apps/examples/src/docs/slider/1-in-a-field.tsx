import { Field, Slider } from "@visaldb/design";

export default function Example() {
  return (
    <Field.Root name="memory" className="max-w-sm">
      <Field.Label>Memory</Field.Label>
      <Slider min={1} max={16} defaultValue={4} formatValue={(value) => `${value} GB`} />
      <Field.Description>More memory makes large queries faster.</Field.Description>
    </Field.Root>
  );
}
