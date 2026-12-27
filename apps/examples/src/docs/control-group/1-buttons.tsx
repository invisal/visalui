import { ChevronDown16Regular } from "@fluentui/react-icons";
import { Button, ControlGroup, Menu, toast } from "@visaldb/design";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-4">
      <ControlGroup aria-label="History">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button>Reset</Button>
      </ControlGroup>

      {/* A main action, and the other ways to do it. */}
      <ControlGroup aria-label="Run">
        <Button variant="primary" onClick={() => toast("Ran the query")}>
          Run
        </Button>
        <Menu.Root>
          <Menu.Trigger variant="primary" size="icon" aria-label="More ways to run">
            <ChevronDown16Regular />
          </Menu.Trigger>
          <Menu.Content align="end">
            <Menu.Item onClick={() => toast("Ran the selection")}>Run selection</Menu.Item>
            <Menu.Item onClick={() => toast("Explained the query")}>Explain</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </ControlGroup>
    </div>
  );
}
