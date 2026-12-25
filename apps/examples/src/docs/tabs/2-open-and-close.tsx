import { Add16Regular } from "@fluentui/react-icons";
import { Button, Tab, TabList, Tabs } from "@visaldb/design";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(["orders", "customers"]);
  const [active, setActive] = useState("orders");
  const [count, setCount] = useState(1);
  const add = () => {
    const name = `query_${count}`;
    setCount(count + 1);
    setOpen([...open, name]);
    setActive(name);
  };
  const close = (name: string) => {
    const rest = open.filter((other) => other !== name);
    setOpen(rest);
    if (name === active) setActive(rest[0]);
  };
  return (
    <Tabs value={active} onValueChange={setActive}>
      <TabList
        aria-label="Tables"
        trailing={
          <Button variant="ghost" size="icon-sm" aria-label="New tab" onClick={add}>
            <Add16Regular />
          </Button>
        }
      >
        {open.map((name) => (
          <Tab key={name} value={name} label={name} onClose={() => close(name)} />
        ))}
      </TabList>
    </Tabs>
  );
}
