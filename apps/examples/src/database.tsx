import {
  Add16Regular,
  ArrowDownload16Regular,
  Copy16Regular,
  Database20Filled,
  Database20Regular,
  DataUsage20Regular,
  Delete16Regular,
  DocumentText16Regular,
  DocumentText20Filled,
  DocumentText20Regular,
  Filter16Regular,
  History20Regular,
  MoreHorizontal16Regular,
  People20Regular,
  Play16Filled,
  Settings20Regular,
  Table16Regular,
  Table20Filled,
  Table20Regular,
} from "@fluentui/react-icons";
import { useEffect, useId, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
  confirm,
  Dialog,
  Input,
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  Menu,
  Popover,
  SearchInput,
  Select,
  Sidebar,
  SidebarItem,
  SidebarScroll,
  SidebarSeparator,
  SidebarSkeleton,
  SidebarTrigger,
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
import { databases, queries, tables } from "./database-data";
import { OverviewBanner } from "./overview-banner";
import { linkTo, usePath } from "./navigation";

type Filter = { column: string; text: string };

function FilterButton({
  columns,
  filter,
  onChange,
}: {
  columns: string[];
  filter: Filter | null;
  onChange: (filter: Filter | null) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [column, setColumn] = useState(columns[0]);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger>
        <Filter16Regular />
        {filter ? `${filter.column}: ${filter.text}` : "Filter"}
      </Popover.Trigger>
      <Popover.Content aria-label="Filter rows">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const text = String(data.get("text")).trim();
            onChange(text ? { column, text } : null);
            setOpen(false);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-column`}>Column</label>
            <Select
              id={`${id}-column`}
              options={columns.map((column) => ({ value: column, label: column }))}
              value={column}
              onValueChange={setColumn}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-text`}>Contains</label>
            <Input id={`${id}-text`} name="text" defaultValue={filter?.text} />
          </div>
          <div className="flex justify-end gap-2">
            {filter && (
              <Popover.Close variant="ghost" onClick={() => onChange(null)}>
                Clear
              </Popover.Close>
            )}
            <Button type="submit" variant="primary">
              Apply
            </Button>
          </div>
        </form>
      </Popover.Content>
    </Popover.Root>
  );
}

function TableView({ name }: { name: string }) {
  const { columns, rows, count } = tables[name];
  const [selected, setSelected] = useState<number[]>([]);
  const [filter, setFilter] = useState<Filter | null>(null);
  const filterColumn = columns.findIndex(({ name }) => name === filter?.column);
  // Keeps each row's number, which the selection is based on.
  const shown = rows
    .map((row, index) => ({ row, index }))
    .filter(
      ({ row }) =>
        !filter ||
        (row[filterColumn] ?? "null").toLowerCase().includes(filter.text.toLowerCase()),
    );
  const toggle = (row: number) =>
    setSelected((current) =>
      current.includes(row)
        ? current.filter((other) => other !== row)
        : [...current, row],
    );
  return (
    <>
      <LayoutHeader>
        <FilterButton
          columns={columns.map(({ name }) => name)}
          filter={filter}
          onChange={setFilter}
        />
        {selected.length > 0 && (
          <Button variant="ghost">
            <Delete16Regular />
            Delete {selected.length}
          </Button>
        )}
        <Button variant="primary" className="ml-auto">
          <Add16Regular />
          Add row
        </Button>
      </LayoutHeader>
      <LayoutBody>
        <Table variant="grid">
          <thead>
            <tr>
              <TableCorner />
              {columns.map((column) => (
                <TableHead key={column.name} numeric={column.numeric}>
                  {column.name}{" "}
                  <span className="font-normal text-text-muted">{column.type}</span>
                </TableHead>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(({ row, index }) => (
              <TableRow key={index} selected={selected.includes(index)}>
                <TableRowNumber
                  aria-label={`Select row ${index + 1}`}
                  aria-pressed={selected.includes(index)}
                  onClick={() => toggle(index)}
                >
                  {index + 1}
                </TableRowNumber>
                {row.map((value, i) => (
                  <TableCell key={columns[i].name} numeric={columns[i].numeric}>
                    {value ?? <span className="text-text-muted italic">null</span>}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </tbody>
        </Table>
      </LayoutBody>
      <LayoutFooter>
        <span className="tabular-nums">
          {filter
            ? `${shown.length} of the ${rows.length} rows here match`
            : `Rows 1 to ${rows.length} of ${count}`}
        </span>
        <div className="ml-auto flex gap-1">
          <Button variant="ghost" size="sm" disabled>
            Previous
          </Button>
          <Button variant="ghost" size="sm">
            Next
          </Button>
        </div>
      </LayoutFooter>
    </>
  );
}

function QueryView({ name }: { name: string }) {
  return (
    <>
      <LayoutHeader>
        <Button variant="primary">
          <Play16Filled />
          Run
        </Button>
      </LayoutHeader>
      <LayoutBody>
        <pre className="p-4 font-mono text-[13px] leading-6">{queries[name]}</pre>
      </LayoutBody>
    </>
  );
}

type Database = (typeof databases)[number];

function NewDatabase({
  taken,
  onCreate,
}: {
  taken: string[];
  onCreate: (database: Database) => void;
}) {
  const id = useId();
  return (
    <Dialog.Root
      onAction={(data) => {
        const name = String(data.get("name")).trim();
        if (!name) return "Enter a name.";
        if (taken.includes(name)) return `There is already a database called ${name}.`;
        onCreate({
          name,
          engine: String(data.get("engine")),
          region: String(data.get("region")),
          size: "0 MB",
          backup: null,
        });
      }}
    >
      <Dialog.Trigger variant="primary" className="ml-auto">
        <Add16Regular />
        New database
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>New database</Dialog.Title>
        <Dialog.Body>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-name`}>Name</label>
            <Input id={`${id}-name`} name="name" autoComplete="off" />
          </div>
          {(["engine", "region"] as const).map((field) => {
            const values = [...new Set(databases.map((database) => database[field]))];
            return (
              <div key={field} className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-${field}`} className="capitalize">
                  {field}
                </label>
                <Select
                  id={`${id}-${field}`}
                  name={field}
                  options={values.map((value) => ({ value, label: value }))}
                  defaultValue={values[0]}
                />
              </div>
            );
          })}
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close>Cancel</Dialog.Close>
          <Dialog.Submit>Create</Dialog.Submit>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

function DatabaseMenu({
  name,
  onBackup,
  onDelete,
}: {
  name: string;
  onBackup: () => void;
  onDelete: () => void;
}) {
  const askToDelete = async () => {
    const sure = await confirm({
      title: `Delete ${name}?`,
      description: "This deletes all of its tables and backups. You can’t undo it.",
      action: "Delete database",
      danger: true,
    });
    if (sure) onDelete();
  };
  return (
    <Menu.Root>
      <Menu.Trigger
        variant="ghost"
        size="icon"
        aria-label={`Actions for ${name}`}
        className="-my-1 size-7"
      >
        <MoreHorizontal16Regular />
      </Menu.Trigger>
      <Menu.Content align="end">
        <Menu.Item
          icon={<Copy16Regular />}
          onClick={() => navigator.clipboard?.writeText(name).catch(() => {})}
        >
          Copy name
        </Menu.Item>
        <Menu.Item icon={<ArrowDownload16Regular />} onClick={onBackup}>
          Back up now
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item danger icon={<Delete16Regular />} onClick={askToDelete}>
          Delete…
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}

/** The front page: its own menu, and the databases to choose from. */
function Home({
  databases,
  onChange,
}: {
  databases: Database[];
  onChange: (databases: Database[]) => void;
}) {
  const [search, setSearch] = useState("");
  const found = databases.filter(({ name }) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <Sidebar collapse="hidden">
        <nav aria-label="Main" className="flex flex-col gap-0.5">
          <SidebarItem
            {...linkTo("/database")}
            icon={<Database20Regular />}
            activeIcon={<Database20Filled />}
            label="Databases"
            trailing={databases.length}
            active
          />
          <SidebarItem href="#" icon={<History20Regular />} label="Backups" />
          <SidebarItem href="#" icon={<DataUsage20Regular />} label="Usage" />
        </nav>
        <SidebarSeparator />
        <nav aria-label="Account" className="flex flex-col gap-0.5">
          <SidebarItem href="#" icon={<People20Regular />} label="Team" />
          <SidebarItem href="#" icon={<Settings20Regular />} label="Settings" />
        </nav>
      </Sidebar>
      <LayoutContent>
        <LayoutHeader>
          <SidebarTrigger />
          <h1 className="font-medium">Databases</h1>
          <ThemeSwitcher className="ml-auto" />
        </LayoutHeader>
        <LayoutBody>
          <OverviewBanner />
          <section
            aria-label="Databases"
            className="mx-auto flex max-w-6xl flex-col gap-3 p-6"
          >
            <div className="flex items-center gap-2">
              <SearchInput
                className="w-64 shrink"
                aria-label="Search databases"
                placeholder="Search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <NewDatabase
                taken={databases.map(({ name }) => name)}
                onCreate={(database) => onChange([database, ...databases])}
              />
            </div>
            <TableFrame>
              <Table>
                <thead>
                  <tr>
                    <TableHead>Name</TableHead>
                    <TableHead>Engine</TableHead>
                    <TableHead numeric>Size</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Last backup</TableHead>
                    <TableHead className="w-0">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </tr>
                </thead>
                <tbody>
                  {found.map((database) => (
                    <TableRow key={database.name}>
                      <TableCell>
                        <a
                          {...linkTo(`/database/${database.name}`)}
                          className="rounded-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          {database.name}
                        </a>
                      </TableCell>
                      <TableCell>{database.engine}</TableCell>
                      <TableCell numeric>{database.size}</TableCell>
                      <TableCell>{database.region}</TableCell>
                      <TableCell className={database.backup ? "" : "text-text-muted"}>
                        {database.backup ?? "Never"}
                      </TableCell>
                      <TableCell className="px-2">
                        <DatabaseMenu
                          name={database.name}
                          onBackup={() =>
                            onChange(
                              databases.map((other) =>
                                other === database ? { ...other, backup: "Just now" } : other,
                              ),
                            )
                          }
                          onDelete={() =>
                            onChange(databases.filter((other) => other !== database))
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {found.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-text-muted">
                        No database matches “{search}”.
                      </TableCell>
                    </TableRow>
                  )}
                </tbody>
              </Table>
            </TableFrame>
          </section>
        </LayoutBody>
      </LayoutContent>
    </>
  );
}

const loaded = new Set<string>();

/** Pretends the table list takes 0.8 seconds the first time a database opens. */
function useFakeLoad(database: string) {
  const [ready, setReady] = useState(loaded.has(database));
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => {
      loaded.add(database);
      setReady(true);
    }, 800);
    return () => clearTimeout(timer);
  }, [database, ready]);
  return ready;
}

/** One open database: its tables and queries, with a way back to the front page. */
function Explorer({ database }: { database: string }) {
  const ready = useFakeLoad(database);
  const [open, setOpen] = useState(["orders", "customers", "Failed payments"]);
  const [active, setActive] = useState<string | null>("orders");
  const [search, setSearch] = useState("");
  const matches = (name: string) =>
    name.toLowerCase().includes(search.trim().toLowerCase());
  const foundTables = Object.keys(tables).filter(matches);
  const foundQueries = Object.keys(queries).filter(matches);

  function show(name: string) {
    if (!open.includes(name)) setOpen([...open, name]);
    setActive(name);
  }

  function close(name: string) {
    const index = open.indexOf(name);
    const rest = open.filter((other) => other !== name);
    setOpen(rest);
    if (name === active) setActive(rest[index] ?? rest[index - 1] ?? null);
  }

  return (
    <>
      <Sidebar collapse="hidden" level={1}>
        <SearchInput
          aria-label="Search tables and queries"
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            const first = foundTables[0] ?? foundQueries[0];
            if (event.key === "Enter" && ready && first) show(first);
            if (event.key === "Escape") setSearch("");
          }}
        />
        {!ready && <SidebarSkeleton />}
        {ready && foundTables.length > 0 && (
          <SidebarScroll>
            <nav aria-label="Tables" className="flex flex-col gap-0.5">
              {foundTables.map((name) => (
                <SidebarItem
                  key={name}
                  href="#"
                  icon={<Table20Regular />}
                  activeIcon={<Table20Filled />}
                  label={name}
                  trailing={tables[name].count}
                  active={name === active}
                  onClick={(event) => {
                    event.preventDefault();
                    show(name);
                  }}
                />
              ))}
            </nav>
          </SidebarScroll>
        )}
        {ready && foundTables.length > 0 && foundQueries.length > 0 && (
          <SidebarSeparator />
        )}
        {ready && foundQueries.length > 0 && (
          <nav aria-label="Saved queries" className="flex flex-col gap-0.5">
            {foundQueries.map((name) => (
              <SidebarItem
                key={name}
                href="#"
                icon={<DocumentText20Regular />}
                activeIcon={<DocumentText20Filled />}
                label={name}
                active={name === active}
                onClick={(event) => {
                  event.preventDefault();
                  show(name);
                }}
              />
            ))}
          </nav>
        )}
        {ready && foundTables.length + foundQueries.length === 0 && (
          <p className="px-2 text-text-muted">Nothing matches “{search}”.</p>
        )}
      </Sidebar>
      <LayoutContent>
        <LayoutHeader>
          <SidebarTrigger />
          <Breadcrumb>
            <BreadcrumbItem {...linkTo("/database")}>Databases</BreadcrumbItem>
            <BreadcrumbItem>{database}</BreadcrumbItem>
          </Breadcrumb>
          <ThemeSwitcher className="ml-auto" />
        </LayoutHeader>
        <Tabs value={active} onValueChange={setActive}>
          <TabList aria-label="Open tabs">
            {open.map((name) => (
              <Tab
                key={name}
                value={name}
                icon={name in tables ? <Table16Regular /> : <DocumentText16Regular />}
                label={name}
                onClose={() => close(name)}
              />
            ))}
          </TabList>
          {open.map((name) => (
            // Kept mounted so each tab remembers its selected rows.
            <TabPanel key={name} value={name} keepMounted>
              {name in tables ? (
                <TableView name={name} />
              ) : (
                <QueryView name={name} />
              )}
            </TabPanel>
          ))}
          {open.length === 0 && (
            <p className="m-auto text-text-muted">Open a table from the sidebar.</p>
          )}
        </Tabs>
      </LayoutContent>
    </>
  );
}

export function DatabaseExample() {
  const path = usePath();
  const [list, setList] = useState<Database[]>(databases);
  const database = list.find(({ name }) => path === `/database/${name}`);
  return (
    <Layout>
      {database ? (
        <Explorer key={database.name} database={database.name} />
      ) : (
        <Home databases={list} onChange={setList} />
      )}
    </Layout>
  );
}
