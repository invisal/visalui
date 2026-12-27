import {
  Add16Regular,
  Apps20Filled,
  Apps20Regular,
  Archive16Regular,
  Copy16Regular,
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
  Card,
  Checkbox,
  confirm,
  Dialog,
  DotChart,
  DotChartKey,
  Field,
  Form,
  Input,
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  Menu,
  Popover,
  Radio,
  RadioGroup,
  SearchInput,
  Select,
  Sidebar,
  SidebarItem,
  SidebarScroll,
  SidebarSeparator,
  SidebarSkeleton,
  SidebarTrigger,
  Slider,
  SplitView,
  SplitViewPane,
  Switch,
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
  Textarea,
  ThemeSwitcher,
  toast,
  type StackedDotPoint,
} from "@visaldb/design";
import { useState, type ComponentType, type ReactNode } from "react";
import { components } from "./component-list";
import { ComponentPage } from "./component-page";
import { linkTo, usePath } from "./navigation";

/*
 * The overview has every component in each of its states, to check a change at a
 * glance. How to use one is on its own page, in component-page.tsx.
 */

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
          <Button variant={variant} size="icon-sm" aria-label="Archive, small">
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

const engines = [
  { value: "postgres", label: "PostgreSQL 17" },
  { value: "mysql", label: "MySQL 8.4" },
  { value: "sqlite", label: "SQLite", disabled: true },
  { value: "long", label: long },
];
const many = Array.from({ length: 40 }, (_, i) => ({
  value: String(i),
  label: `Option ${i + 1}`,
}));

function Selects() {
  return (
    <>
      <Example name="Empty, chosen, disabled">
        <Select aria-label="Empty" options={engines} placeholder="Choose one" className="w-56" />
        <Select aria-label="Chosen" options={engines} defaultValue="mysql" className="w-56" />
        <Select aria-label="Disabled" options={engines} defaultValue="mysql" disabled className="w-56" />
      </Example>
      <Example name="Long text, and a long list">
        <Select aria-label="Long text" options={engines} defaultValue="long" className="w-56" />
        <Select aria-label="Long list" options={many} defaultValue="30" className="w-56" />
      </Example>
    </>
  );
}

function Menus() {
  const [lines, setLines] = useState(true);
  return (
    <Example name="With icons, and with checkboxes">
      <Menu.Root>
        <Menu.Trigger>Actions</Menu.Trigger>
        <Menu.Content>
          <Menu.Item icon={<Copy16Regular />} trailing="Ctrl C">
            Copy
          </Menu.Item>
          <Menu.Item icon={<Archive16Regular />} disabled>
            Archive
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item icon={<Delete16Regular />} danger>
            Delete…
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <Menu.Root>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Content>
          <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>
            Grid lines
          </Menu.CheckboxItem>
          <Menu.CheckboxItem>Row numbers</Menu.CheckboxItem>
        </Menu.Content>
      </Menu.Root>
    </Example>
  );
}

function Popovers() {
  return (
    <Example name="With a control">
      <Popover.Root>
        <Popover.Trigger>Rename</Popover.Trigger>
        <Popover.Content aria-label="Rename" className="flex gap-2">
          <Input aria-label="Name" defaultValue="shop_production" className="flex-1" />
          <Popover.Close variant="primary">Save</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </Example>
  );
}

function Fields() {
  const help = <Field.Description>Used in the address, so keep it short.</Field.Description>;
  return (
    <Example name="Alone, with help, with an error, with both, disabled, and a Select">
      <div className="grid w-full gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        <Field.Root>
          <Field.Label>Name</Field.Label>
          <Input defaultValue="blog" />
        </Field.Root>
        <Field.Root>
          <Field.Label>Name</Field.Label>
          <Input defaultValue="blog" />
          {help}
        </Field.Root>
        <Field.Root error="This name is already used.">
          <Field.Label>Name</Field.Label>
          <Input defaultValue="blog" />
        </Field.Root>
        <Field.Root error="This name is already used.">
          <Field.Label>Name</Field.Label>
          <Input defaultValue="blog" />
          {help}
        </Field.Root>
        <Field.Root disabled>
          <Field.Label>Name</Field.Label>
          <Input defaultValue="blog" />
          {help}
        </Field.Root>
        <Field.Root>
          <Field.Label>Engine</Field.Label>
          <Select options={engines} defaultValue="postgres" />
          <Field.Description>You can’t change this later.</Field.Description>
        </Field.Root>
      </div>
    </Example>
  );
}

function Checkboxes() {
  const [picked, setPicked] = useState(["orders"]);
  const tables = ["orders", "customers", "products"];
  return (
    <>
      <Example name="Off, on, some, disabled">
        <div className="flex flex-col gap-2 pointer-coarse:gap-0">
          <Checkbox
            checked={picked.length === tables.length}
            indeterminate={picked.length > 0 && picked.length < tables.length}
            onCheckedChange={(all) => setPicked(all ? tables : [])}
          >
            All tables
          </Checkbox>
          {tables.map((name) => (
            <Checkbox
              key={name}
              className="ml-6"
              checked={picked.includes(name)}
              onCheckedChange={(on) =>
                setPicked(on ? [...picked, name] : picked.filter((other) => other !== name))
              }
            >
              {name}
            </Checkbox>
          ))}
          <Checkbox disabled>Disabled</Checkbox>
          <Checkbox disabled defaultChecked>
            Disabled and on
          </Checkbox>
        </div>
      </Example>
    </>
  );
}

function Switches() {
  return (
    <>
      <Example name="Off, on, disabled">
        <Card className="w-full max-w-sm divide-y divide-line">
          <Switch defaultChecked className="px-4 py-3" description="Every night at 03:00.">
            Back up automatically
          </Switch>
          <Switch className="px-4 py-3">Email me when a backup fails</Switch>
          <Switch className="px-4 py-3" disabled description="Needs the Team plan.">
            Keep backups for a year
          </Switch>
        </Card>
      </Example>
    </>
  );
}

function Radios() {
  const [sent, setSent] = useState("");
  return (
    <>
      <Example name="In a form. Try sending it empty">
        <Form.Root
          className="w-full max-w-sm"
          onAction={(data) => setSent(JSON.stringify(Object.fromEntries(data)))}
        >
          <Field.Root name="plan">
            <Field.Label>Backups</Field.Label>
            <RadioGroup required>
              <Radio value="daily" description="Kept for 7 days.">
                Every day
              </Radio>
              <Radio value="hourly" description="Kept for 24 hours.">
                Every hour
              </Radio>
              <Radio value="never">Never</Radio>
            </RadioGroup>
          </Field.Root>
          <Field.Root name="agree">
            <Checkbox required>I know this may slow down the database</Checkbox>
          </Field.Root>
          <Form.Footer className="items-center">
            <Form.Submit>Save</Form.Submit>
            <span role="status" className="min-w-0 break-words text-text-muted">
              {sent}
            </span>
          </Form.Footer>
        </Form.Root>
      </Example>
    </>
  );
}

function Sliders() {
  const [size, setSize] = useState(1024);
  return (
    <>
      <Example name="Start, middle, end, disabled">
        <div className="flex w-full max-w-sm flex-col">
          <Slider aria-label="Start" defaultValue={0} />
          <Slider aria-label="Middle" defaultValue={50} />
          <Slider aria-label="End" defaultValue={100} />
          <Slider aria-label="Disabled" defaultValue={50} disabled />
        </div>
      </Example>
      <Example name="Large steps, and small ones">
        <div className="flex w-full max-w-sm flex-col">
          <Slider
            aria-label="Cache"
            min={256}
            max={4096}
            step={256}
            value={size}
            onValueChange={setSize}
            formatValue={(value) => `${value.toLocaleString()} MB`}
          />
          <Slider
            aria-label="Sample"
            max={1}
            step={0.05}
            defaultValue={0.25}
            formatValue={(value) => `${Math.round(value * 100)}%`}
          />
        </div>
      </Example>
      <Example name="Narrow">
        <Slider aria-label="Narrow" defaultValue={30} className="w-32" />
      </Example>
    </>
  );
}

function Toasts() {
  return (
    <Example name="Plain, with an action, and an error, which stays">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => toast("Saved")}>Save</Button>
        <Button
          onClick={() =>
            toast("Moved to Archive", {
              action: "Undo",
              onAction: () => void toast("Moved back"),
            })
          }
        >
          Archive
        </Button>
        <Button onClick={() => toast.error("Could not reach the server.")}>Fail</Button>
        <Button
          onClick={() =>
            toast.error("The email to Mira Sandoval was not sent, as the attachment is too large.", {
              action: "Edit",
            })
          }
        >
          Fail, with an action
        </Button>
      </div>
    </Example>
  );
}

function Forms() {
  const [saved, setSaved] = useState(false);
  return (
    <Example name="Try saving it empty, then with the name “blog”">
      <Form.Root
        className="w-full max-w-sm"
        onAction={async (data) => {
          setSaved(false);
          await new Promise((done) => setTimeout(done, 600));
          if (data.get("name") === "blog") return { name: "This name is already used." };
          if (data.get("name") === "offline") return "Could not reach the server. Try again.";
          setSaved(true);
        }}
      >
        <Field.Root name="name">
          <Field.Label>Name</Field.Label>
          <Input required autoComplete="off" />
          <Field.Description>Used in the address, so keep it short.</Field.Description>
        </Field.Root>
        <Field.Root name="email">
          <Field.Label>Alerts go to</Field.Label>
          <Input type="email" placeholder="name@example.com" />
        </Field.Root>
        <Field.Root name="engine">
          <Field.Label>Engine</Field.Label>
          <Select options={engines} placeholder="Choose one" required />
        </Field.Root>
        <Field.Root name="notes">
          <Field.Label>Notes</Field.Label>
          <Textarea />
        </Field.Root>
        <Form.Footer className="items-center">
          <Form.Submit>Save</Form.Submit>
          <span role="status" className="text-text-muted">
            {saved && "Saved"}
          </span>
        </Form.Footer>
      </Form.Root>
    </Example>
  );
}

function Dialogs() {
  return (
    <>
      <Example name="A form that takes a second, long content, and three buttons">
        <Dialog.Root
          onAction={async (data) => {
            await new Promise((done) => setTimeout(done, 1000));
            if (data.get("name") === "shop_staging") return "Choose a different name.";
          }}
        >
          <Dialog.Trigger>Rename…</Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>Rename database</Dialog.Title>
            <Dialog.Body>
              <Dialog.Description>
                Apps that use the old name will stop working.
              </Dialog.Description>
              <Input name="name" aria-label="Name" defaultValue="shop_staging" />
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.Close>Cancel</Dialog.Close>
              <Dialog.Submit>Rename</Dialog.Submit>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
        <Dialog.Root>
          <Dialog.Trigger>Long</Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>Long content</Dialog.Title>
            <Dialog.Body>
              {many.map(({ value, label }) => (
                <p key={value}>{label}</p>
              ))}
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.Close>Close</Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
        <Dialog.Root>
          <Dialog.Trigger>Three buttons</Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title plain>Save your changes?</Dialog.Title>
            <Dialog.Footer>
              <Dialog.Close>Don’t save</Dialog.Close>
              <Dialog.Close>Cancel</Dialog.Close>
              <Dialog.Close variant="primary">Save</Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      </Example>
    </>
  );
}

function Confirms() {
  const [answer, setAnswer] = useState("");
  return (
    <>
      <Example name="Harmless, and one that deletes">
        <Button
          onClick={async () => {
            const sure = await confirm({ title: "Send the invoice now?", action: "Send" });
            setAnswer(sure ? "Sent" : "Not sent");
          }}
        >
          Send…
        </Button>
        <Button
          onClick={async () => {
            const sure = await confirm({
              title: "Delete shop_staging?",
              description: "You can’t undo this.",
              action: "Delete",
              danger: true,
            });
            setAnswer(sure ? "Deleted" : "Not deleted");
          }}
        >
          Delete…
        </Button>
        <span role="status" className="text-text-muted">
          {answer}
        </span>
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
                size="icon-sm"
                aria-label="New tab"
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

const cpuSeries = ["This server", "Other programs"] as const;
const cpu: StackedDotPoint[] = wave.map(({ time, value }, i) => ({
  time,
  values: [value * 0.6, 12 + 10 * Math.sin(i / 9) ** 2],
}));
/** Even the smallest part keeps a dot, unless it is zero. */
const smallParts: StackedDotPoint[] = wave.map(({ time, value }, i) => ({
  time,
  values: [i % 40 < 20 ? 0 : 0.2, value * 0.8],
}));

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
      <Example name="Stacked">
        <div className="flex w-full flex-col gap-3">
          <DotChartKey series={cpuSeries} />
          <DotChart
            label="CPU"
            points={cpu}
            series={cpuSeries}
            className="h-48 w-full"
            {...shared}
          />
        </div>
      </Example>
      <Example name="Stacked, one part very small">
        <DotChart
          label="Parts"
          points={smallParts}
          series={cpuSeries}
          className="h-32 w-full"
          {...shared}
        />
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
    <Example name="Drag the line between them, or double-click it to reset" framed>
      <SplitView className="h-44">
        <SplitViewPane aria-label="List" resizable defaultWidth={200} minWidth={120}>
          <LayoutHeader>List</LayoutHeader>
        </SplitViewPane>
        <SplitViewPane aria-label="Detail">
          <LayoutHeader>
            Detail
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

/** By the id of their page. Layout has none here, as this page is one. */
const states: Record<string, ComponentType> = {
  button: Buttons,
  input: Inputs,
  select: Selects,
  checkbox: Checkboxes,
  radio: Radios,
  switch: Switches,
  slider: Sliders,
  field: Fields,
  form: Forms,
  menu: Menus,
  popover: Popovers,
  dialog: Dialogs,
  confirm: Confirms,
  toast: Toasts,
  tabs: TabsExample,
  breadcrumb: Breadcrumbs,
  table: Tables,
  "dot-chart": Charts,
  sidebar: SidebarItems,
  "split-view": Panes,
};

function Overview() {
  return components.map(({ id, name }) => {
    const States = states[id];
    if (!States) return null;
    return (
      <section key={id} aria-label={name} className="flex flex-col gap-6">
        <h2 className="border-b border-line pb-2 font-semibold">
          <a
            {...linkTo(`/components/${id}`)}
            className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {name}
          </a>
        </h2>
        <States />
      </section>
    );
  });
}

export function ComponentsPage() {
  const [, , id] = usePath().split("/");
  const component = components.find((other) => other.id === id);
  return (
    <Layout>
      <Sidebar collapse="hidden">
        <SidebarItem
          {...linkTo("/components")}
          icon={<Apps20Regular />}
          activeIcon={<Apps20Filled />}
          label="Overview"
          active={!component}
        />
        <SidebarSeparator />
        <SidebarScroll>
          <nav aria-label="Components" className="flex flex-col gap-0.5">
            {components.map((other) => (
              <SidebarItem
                key={other.id}
                {...linkTo(`/components/${other.id}`)}
                icon={<Document20Regular />}
                label={other.name}
                active={other === component}
              />
            ))}
          </nav>
        </SidebarScroll>
        <SidebarSeparator />
        <nav aria-label="Examples" className="flex flex-col gap-0.5">
          <SidebarItem href="/database" icon={<Folder20Regular />} label="Database" />
          <SidebarItem href="/email" icon={<Folder20Regular />} label="Email" />
          <SidebarItem href="/blog" icon={<Folder20Regular />} label="Blog" />
          <SidebarItem href="/page" icon={<Folder20Regular />} label="DatabasePage" />
          <SidebarItem href="/row" icon={<Folder20Regular />} label="RowEncoding" />
        </nav>
      </Sidebar>
      <LayoutContent>
        <LayoutHeader>
          <SidebarTrigger />
          {component ? (
            <Breadcrumb>
              <BreadcrumbItem {...linkTo("/components")}>Components</BreadcrumbItem>
              <BreadcrumbItem>{component.name}</BreadcrumbItem>
            </Breadcrumb>
          ) : (
            <h1 className="font-medium">Components</h1>
          )}
          <ThemeSwitcher className="ml-auto" />
        </LayoutHeader>
        {/* A new one for each page, so it starts at the top. */}
        <LayoutBody key={component?.id}>
          <div className="mx-auto flex max-w-4xl flex-col gap-12 p-6">
            {component ? <ComponentPage {...component} /> : <Overview />}
          </div>
        </LayoutBody>
      </LayoutContent>
    </Layout>
  );
}
