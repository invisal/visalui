import { Select } from "@visaldb/design";
import { useState } from "react";

const engines = [
  { value: "postgres", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "sqlite", label: "SQLite" },
];

export default function Example() {
  const [engine, setEngine] = useState("postgres");
  return (
    <Select
      aria-label="Engine"
      options={engines}
      value={engine}
      onValueChange={setEngine}
      className="w-56"
    />
  );
}
