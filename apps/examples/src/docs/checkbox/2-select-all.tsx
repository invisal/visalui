import { Checkbox } from "@visaldb/design";
import { useState } from "react";

const tables = ["customers", "orders", "products"];

export default function Example() {
  const [picked, setPicked] = useState(["orders"]);
  return (
    <div className="flex flex-col gap-2">
      <Checkbox
        checked={picked.length === tables.length}
        indeterminate={picked.length > 0 && picked.length < tables.length}
        onCheckedChange={(all) => setPicked(all ? tables : [])}
      >
        All tables
      </Checkbox>
      {tables.map((name) => (
        <Checkbox
          key={name}
          className="ml-6"
          checked={picked.includes(name)}
          onCheckedChange={(on) =>
            setPicked(on ? [...picked, name] : picked.filter((other) => other !== name))
          }
        >
          {name}
        </Checkbox>
      ))}
    </div>
  );
}
