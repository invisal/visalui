import {
  Add16Regular,
  Database20Filled,
  Database20Regular,
  DataUsage20Regular,
  Delete16Regular,
  DocumentText16Regular,
  DocumentText20Filled,
  DocumentText20Regular,
  Filter16Regular,
  History20Regular,
  People20Regular,
  Play16Filled,
  Settings20Regular,
  Table16Regular,
  Table20Filled,
  Table20Regular,
} from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { Breadcrumb, BreadcrumbItem } from "../components/breadcrumb";
import { Button } from "../components/button";
import { SearchInput } from "../components/input";
import {
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
} from "../components/layout";
import {
  Sidebar,
  SidebarItem,
  SidebarScroll,
  SidebarSeparator,
  SidebarSkeleton,
  SidebarTrigger,
} from "../components/sidebar";
import {
  Table,
  TableCell,
  TableCorner,
  TableFrame,
  TableHead,
  TableRow,
  TableRowNumber,
} from "../components/table";
import { Tab, TabList, TabPanel, Tabs } from "../components/tabs";
import { ThemeSwitcher } from "../components/theme-switcher";
import { databases, queries, tables } from "./database-data";
import { FlushBanner } from "./flush-banner";
import { FlushDemo } from "./flush-demo";
import { linkTo, usePath } from "./navigation";

function TableView({ name }: { name: string }) {
  const { columns, rows, count } = tables[name];
  const [selected, setSelected] = useState<number[]>([]);
  const toggle = (row: number) =>
    setSelected((current) =>
      current.includes(row)
        ? current.filter((other) => other !== row)
        : [...current, row],
    );
  return (
    <>
      <LayoutHeader>
        <Button>
          <Filter16Regular />
          Filter
        </Button>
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
            {rows.map((row, index) => (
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
          Rows 1 to {rows.length} of {count}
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

// Preview only, to compare the two banners: /database?banner=pixel
const pixelBanner =
  new URLSearchParams(location.search).get("banner") === "pixel";

/** The front page: its own menu, and the databases to choose from. */
function Home() {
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
          {pixelBanner ? <FlushDemo /> : <FlushBanner />}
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
              <Button variant="primary" className="ml-auto">
                <Add16Regular />
                New database
              </Button>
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
                    </TableRow>
                  ))}
                  {found.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-text-muted">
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
  const database = databases.find(({ name }) => path === `/database/${name}`);
  return (
    <Layout>
      {database ? (
        <Explorer key={database.name} database={database.name} />
      ) : (
        <Home />
      )}
    </Layout>
  );
}
