import { Switch } from "@visaldb/design";
import { useState } from "react";

export default function Example() {
  const [on, setOn] = useState(true);
  return (
    <Switch checked={on} onCheckedChange={setOn} className="max-w-sm">
      {on ? "Backups are on" : "Backups are off"}
    </Switch>
  );
}
