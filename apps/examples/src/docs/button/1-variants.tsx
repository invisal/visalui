import { Button } from "@visaldb/design";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="danger">Delete</Button>
    </div>
  );
}
