import { DatabasePage, type PagePart } from "./database-page";

// Made up, and not to scale.
const header: PagePart[] = [
  { label: "Checksum", size: 96, color: "red" },
  { label: "Page type", size: 96, color: "blue" },
  { label: "Row count", size: 96, color: "green" },
];
const rows: PagePart[] = [40, 32, 40, 40, 40, 40].map((size) => ({ label: "Row", size }));
const subtle = (parts: PagePart[]) => parts.map((part) => ({ ...part, subtle: true }));

export default function Example() {
  return (
    <div className="flex flex-col gap-4">
      <p>First, the header.</p>
      <DatabasePage size={1280} head={header} />
      <p>Then the rows, from the end. The header is subtle, as it was explained already.</p>
      <DatabasePage size={1280} head={subtle(header)} tail={rows} />
    </div>
  );
}
