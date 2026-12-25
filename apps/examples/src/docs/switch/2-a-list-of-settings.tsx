import { Switch } from "@visaldb/design";

export default function Example() {
  return (
    <div className="max-w-sm divide-y divide-line rounded-lg border border-line-strong">
      <Switch defaultChecked className="px-4 py-3" description="Every night at 03:00.">
        Back up automatically
      </Switch>
      <Switch className="px-4 py-3">Email me when a backup fails</Switch>
    </div>
  );
}
