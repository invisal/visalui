import {
  Add16Regular,
  Archive16Regular,
  Delete16Regular,
  Document20Regular,
  Folder20Filled,
  Folder20Regular,
  Table16Regular,
} from "@fluentui/react-icons";
import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
  DotChart,
  Input,
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  SearchInput,
  Sidebar,
  SidebarItem,
  SidebarSeparator,
  SidebarSkeleton,
  SidebarTrigger,
  SplitView,
  SplitViewPane,
  Tab,
  Table,
  TableCell,
  TableCorner,
  TableFrame,
  TableHead,
  TableRow,
  TableRowNumber,
  TabList,
  TabPanel,
  Tabs,
  ThemeSwitcher,
} from "@visaldb/design";
import { useState, useSyncExternalStore, type ReactNode } from "react";

/* Every component in each of its states, to check a change at a glance. */

const variants = ["primary", "secondary", "ghost", "danger"] as const;
const long = "A very long name that does not fit in the space it has been given";

const wave = Array.from({ length: 240 }, (_, i) => ({
  time: 1_798_000_000_000 + i * 15_000,
  value: 50 + 35 * Math.sin(i / 18) * Math.cos(i / 47),
}));
const flat = wave.map(({ time }, i) => ({ time, value: i < 120 ? 0 : 100 }));
const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function Buttons() {
  return (
    <>
      {variants.map((variant) => (
        <Example key={variant} name={variant}>
          <Button variant={variant}>Save</Button>
          <Button variant={variant}>
            <Add16Regular />
            Add
          </Button>
          <Button variant={variant} size="sm">
            Small
          </Button>
          <Button variant={variant} size="icon" aria-label="Archive">
            <Archive16Regular />
          </Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
        </Example>
      ))}
    </>
  );
}

function Inputs() {
  return (
    <>
      <Example name="Input">
        <Input aria-label="Empty" placeholder="Placeholder" className="w-56" />
        <Input aria-label="Filled" defaultValue="shop_production" className="w-56" />
        <Input aria-label="Disabled" defaultValue="Disabled" disabled className="w-56" />
      </Example>
      <Example name="SearchInput">
        <SearchInput aria-label="Search" placeholder="Search" className="w-56" />
      </Example>
    </>
  );
}

function TabsExample() {
  const [open, setOpen] = useState(["orders", "customers", "products"]);
  return (
    <>
      <Example name="Fixed" framed>
        <Tabs defaultValue="one">
          <TabList aria-label="Fixed tabs">
            <Tab value="one" label="Overview" />
            <Tab value="two" label="With icon" icon={<Table16Regular />} />
            <Tab value="three" label="Third" />
          </TabList>
          {["one", "two", "three"].map((name) => (
            <TabPanel key={name} value={name} className="p-4">
              Panel {name}
            </TabPanel>
          ))}
        </Tabs>
      </Example>
      <Example name="Closable, with a trailing button" framed>
        <Tabs defaultValue="orders">
          <TabList
            aria-label="Closable tabs"
            trailing={
              <Button
                variant="ghost"
                size="icon"
                aria-label="New tab"
                className="size-7"
                onClick={() => setOpen([...open, `table_${open.length + 1}`])}
              >
                <Add16Regular />
              </Button>
            }
          >
            {open.map((name) => (
              <Tab
                key={name}
                value={name}
                label={name}
                icon={<Table16Regular />}
                onClose={() => setOpen(open.filter((other) => other !== name))}
              />
            ))}
          </TabList>
        </Tabs>
      </Example>
    </>
  );
}

function Breadcrumbs() {
  return (
    <>
      <Example name="Two levels">
        <Breadcrumb>
          <BreadcrumbItem href="#breadcrumb">Databases</BreadcrumbItem>
          <BreadcrumbItem>shop_production</BreadcrumbItem>
        </Breadcrumb>
      </Example>
      <Example name="Too long">
        <div className="w-72">
          <Breadcrumb>
            <BreadcrumbItem href="#breadcrumb">Databases</BreadcrumbItem>
            <BreadcrumbItem>{long}</BreadcrumbItem>
          </Breadcrumb>
        </div>
      </Example>
    </>
  );
}

function Tables() {
  const rows = [
    ["orders", "10,482", "Today"],
    ["customers", "8,214", "Yesterday"],
    [long, "12", "Never"],
  ];
  const [selected, setSelected] = useState(1);
  return (
    <>
      <Example name="List in a TableFrame">
        <TableFrame className="w-full">
          <Table>
            <thead>
              <tr>
                <TableHead>Name</TableHead>
                <TableHead numeric>Rows</TableHead>
                <TableHead>Changed</TableHead>
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, count, changed]) => (
                <TableRow key={name}>
                  <TableCell>{name}</TableCell>
                  <TableCell numeric>{count}</TableCell>
                  <TableCell>{changed}</TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </TableFrame>
      </Example>
      <Example name="Grid, edge to edge, with a selected row" framed>
        <div className="overflow-x-auto">
          <Table variant="grid">
            <thead>
              <tr>
                <TableCorner />
                <TableHead>name</TableHead>
                <TableHead numeric>rows</TableHead>
                <TableHead>changed</TableHead>
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, count, changed], i) => (
                <TableRow key={name} selected={i === selected}>
                  <TableRowNumber aria-label={`Select row ${i + 1}`} onClick={() => setSelected(i)}>
                    {i + 1}
                  </TableRowNumber>
                  <TableCell>{name}</TableCell>
                  <TableCell numeric>{count}</TableCell>
                  <TableCell>{changed}</TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </div>
      </Example>
    </>
  );
}

function Charts() {
  const shared = {
    max: 100,
    formatValue: (value: number) => `${Math.round(value)}%`,
    formatTime: (time: number) => clock.format(time),
  };
  return (
    <>
      <Example name="Normal">
        <DotChart label="Wave" points={wave} className="h-48 w-full" {...shared} />
      </Example>
      <Example name="Empty, then full">
        <DotChart label="Empty, then full" points={flat} className="h-32 w-full" {...shared} />
      </Example>
      <Example name="Small">
        <DotChart label="Small" points={wave} className="h-28 w-72" {...shared} />
      </Example>
    </>
  );
}

function SidebarItems() {
  return (
    <Example name="Items, a separator and a skeleton">
      <div className="flex w-60 flex-col gap-3 rounded-lg bg-sidebar px-3 py-4">
        <div className="flex flex-col gap-0.5">
          <SidebarItem href="#sidebar" icon={<Document20Regular />} label="Normal" />
          <SidebarItem
            href="#sidebar"
            icon={<Folder20Regular />}
            activeIcon={<Folder20Filled />}
            label="Active"
            trailing="4"
            active
          />
          <SidebarItem
            href="#sidebar"
            icon={<Document20Regular />}
            label={long}
            trailing="10,482"
          />
        </div>
        <SidebarSeparator />
        <SidebarSkeleton rows={3} />
      </div>
    </Example>
  );
}

function Panes() {
  return (
    <Example name="A fixed and a flexible pane, with a header and footer" framed>
      <SplitView className="h-44">
        <SplitViewPane aria-label="Fixed" className="w-40 flex-none">
          <LayoutHeader>Fixed</LayoutHeader>
        </SplitViewPane>
        <SplitViewPane aria-label="Flexible">
          <LayoutHeader>
            Flexible
            <Button variant="ghost" size="icon" aria-label="Delete" className="ml-auto">
              <Delete16Regular />
            </Button>
          </LayoutHeader>
          <LayoutBody className="p-4">Body</LayoutBody>
          <LayoutFooter>Footer</LayoutFooter>
        </SplitViewPane>
      </SplitView>
    </Example>
  );
}

function Example({
  name,
  framed,
  children,
}: {
  name: string;
  /** For parts that normally reach the edges of LayoutContent. */
  framed?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-text-muted">{name}</h3>
      {framed ? (
        <div className="overflow-hidden rounded-lg border border-line">{children}</div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      )}
    </div>
  );
}

const sections = [
  ["button", "Button", Buttons],
  ["input", "Input", Inputs],
  ["tabs", "Tabs", TabsExample],
  ["breadcrumb", "Breadcrumb", Breadcrumbs],
  ["table", "Table", Tables],
  ["dot-chart", "DotChart", Charts],
  ["sidebar", "Sidebar", SidebarItems],
  ["split-view", "SplitView", Panes],
] as const;

function subscribe(onChange: () => void) {
  addEventListener("hashchange", onChange);
  return () => removeEventListener("hashchange", onChange);
}

export function ComponentsPage() {
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1));
  return (
    <Layout>
      <Sidebar collapse="hidden">
        <nav aria-label="Components" className="flex flex-col gap-0.5">
          {sections.map(([id, name]) => (
            <SidebarItem
              key={id}
              href={`#${id}`}
              icon={<Document20Regular />}
              label={name}
              active={id === (hash || "button")}
            />
          ))}
        </nav>
        <SidebarSeparator />
        <nav aria-label="Examples" className="flex flex-col gap-0.5">
          <SidebarItem href="/database" icon={<Folder20Regular />} label="Database" />
          <SidebarItem href="/email" icon={<Folder20Regular />} label="Email" />
        </nav>
      </Sidebar>
      <LayoutContent>
        <LayoutHeader>
          <SidebarTrigger />
          <h1 className="font-medium">Components</h1>
          <ThemeSwitcher className="ml-auto" />
        </LayoutHeader>
        <LayoutBody>
          <div className="mx-auto flex max-w-4xl flex-col gap-12 p-6">
            {sections.map(([id, name, Section]) => (
              <section key={id} id={id} aria-label={name} className="flex scroll-mt-6 flex-col gap-6">
                <h2 className="border-b border-line pb-2 font-semibold">{name}</h2>
                <Section />
              </section>
            ))}
          </div>
        </LayoutBody>
      </LayoutContent>
    </Layout>
  );
}
