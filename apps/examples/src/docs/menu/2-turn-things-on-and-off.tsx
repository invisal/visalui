import { Menu } from "@visaldb/design";
import { useState } from "react";

export default function Example() {
  const [lines, setLines] = useState(true);
  return (
    <Menu.Root>
      <Menu.Trigger>View</Menu.Trigger>
      <Menu.Content>
        <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>
          Grid lines
        </Menu.CheckboxItem>
        <Menu.CheckboxItem defaultChecked>Row numbers</Menu.CheckboxItem>
      </Menu.Content>
    </Menu.Root>
  );
}
