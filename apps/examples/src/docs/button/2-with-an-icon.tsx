import { Add16Regular, Archive16Regular } from "@fluentui/react-icons";
import { Button } from "@visaldb/design";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button>
        <Add16Regular />
        Add
      </Button>
      <Button variant="ghost" size="icon" aria-label="Archive">
        <Archive16Regular />
      </Button>
    </div>
  );
}
