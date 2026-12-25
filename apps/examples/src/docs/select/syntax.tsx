import { Select } from "@visaldb/design";

<Select
  options={[
    { value: "postgres", label: "PostgreSQL" },
    { value: "sqlite", label: "SQLite", disabled: true },
  ]}
  placeholder="Choose one"
  name="engine"
  required
  // Without these it keeps its own value. Start it with defaultValue.
  value="postgres"
  onValueChange={(value) => {}}
/>;
