import { Slider } from "@visaldb/design";
import { useState } from "react";

export default function Example() {
  const [volume, setVolume] = useState(40);
  const [saved, setSaved] = useState(40);
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Slider
        aria-label="Volume"
        value={volume}
        onValueChange={setVolume}
        onValueCommitted={setSaved}
        formatValue={(value) => `${value}%`}
      />
      <p className="text-text-muted">Saved: {saved}%</p>
    </div>
  );
}
