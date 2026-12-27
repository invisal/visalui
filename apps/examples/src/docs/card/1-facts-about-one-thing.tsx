import { Button, Card } from "@visaldb/design";

const facts = [
  ["Engine", "PostgreSQL 17"],
  ["Region", "Frankfurt"],
  ["Size", "122 GB"],
];

export default function Example() {
  return (
    <Card className="max-w-sm divide-y divide-line">
      <div className="flex items-center gap-2 py-2 pr-2 pl-4">
        <h3 className="flex-1 font-medium">shop_production</h3>
        <Button size="sm">Open</Button>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 px-4 py-3">
        {facts.map(([name, value]) => (
          <div key={name} className="col-span-2 grid grid-cols-subgrid">
            <dt className="text-text-muted">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
