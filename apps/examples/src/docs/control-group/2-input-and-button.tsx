import { Button, ControlGroup, Input, toast } from "@visaldb/design";

export default function Example() {
  return (
    <ControlGroup aria-label="Invite" className="w-80">
      <Input type="email" aria-label="Email" placeholder="name@example.com" />
      <Button onClick={() => toast("Invited")}>Invite</Button>
    </ControlGroup>
  );
}
