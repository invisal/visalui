import { Field, Radio, RadioGroup } from "@visaldb/design";

export default function Example() {
  return (
    <Field.Root name="backups">
      <Field.Label>Backups</Field.Label>
      <RadioGroup defaultValue="daily">
        <Radio value="daily" description="Kept for 7 days.">
          Every day
        </Radio>
        <Radio value="hourly" description="Kept for 24 hours.">
          Every hour
        </Radio>
        <Radio value="never">Never</Radio>
      </RadioGroup>
    </Field.Root>
  );
}
