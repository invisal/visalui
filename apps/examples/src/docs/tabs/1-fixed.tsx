import { Tab, TabList, TabPanel, Tabs } from "@visaldb/design";

export default function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabList aria-label="Database">
        <Tab value="overview" label="Overview" />
        <Tab value="usage" label="Usage" />
      </TabList>
      <TabPanel value="overview" className="p-4">
        12 tables
      </TabPanel>
      <TabPanel value="usage" className="p-4">
        4.2 GB
      </TabPanel>
    </Tabs>
  );
}
