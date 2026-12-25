import { Radio, RadioGroup, setTheme, useTheme, type Theme } from "@visaldb/design";

export default function Example() {
  return (
    <RadioGroup
      aria-label="Theme"
      value={useTheme()}
      onValueChange={(theme) => setTheme(theme as Theme)}
    >
      <Radio value="light">Light</Radio>
      <Radio value="dark">Dark</Radio>
      <Radio value="system">Same as this device</Radio>
    </RadioGroup>
  );
}
