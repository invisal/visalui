import { Button, ControlGroup, Input } from "@visaldb/design";

<ControlGroup
  aria-label="Invite" // says what the controls are for together
  className="w-80" // without one it is as wide as its content
>
  {/* Any of Button, Input, Select and Menu.Trigger, in any order. */}
  <Input aria-label="Email" placeholder="Email" />
  <Button>Invite</Button>
</ControlGroup>;
