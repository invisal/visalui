import { Table16Regular } from "@fluentui/react-icons";
import { Button, Tab, TabList, TabPanel, Tabs } from "@visaldb/design";

<Tabs
  defaultValue="orders" // or value, with onValueChange
>
  <TabList aria-label="Tables" trailing={<Button size="icon-sm" aria-label="New tab" />}>
    <Tab
      value="orders"
      label="orders"
      icon={<Table16Regular />}
      onClose={() => {}} // adds a close button
    />
  </TabList>
  <TabPanel value="orders">Rows</TabPanel>
</Tabs>;
