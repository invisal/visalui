import { SearchInput } from "@visaldb/design";
import { useState } from "react";

const tables = ["customers", "orders", "products"];

export default function Example() {
  const [search, setSearch] = useState("");
  const found = tables.filter((name) => name.includes(search.toLowerCase()));
  return (
    <div className="flex flex-col gap-3">
      <SearchInput
        aria-label="Search tables"
        placeholder="Search"
        className="w-56"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <p className="text-text-muted">{found.join(", ") || "Nothing found"}</p>
    </div>
  );
}
