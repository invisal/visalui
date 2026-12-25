import {
  Add16Regular,
  Delete16Regular,
  DocumentText16Regular,
  DocumentText20Filled,
  DocumentText20Regular,
  Filter16Regular,
  Play16Filled,
  Table16Regular,
  Table20Filled,
  Table20Regular,
} from "@fluentui/react-icons";
import { useState } from "react";
import { Button } from "../components/button";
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
  SidebarTrigger,
} from "../components/sidebar";
import {
  Table,
  TableCell,
  TableCorner,
  TableHead,
  TableRow,
  TableRowNumber,
} from "../components/table";
import { Tab, TabList, TabPanel, Tabs } from "../components/tabs";
import { queries, tables } from "./database-data";

function Breadcrumb({ page }: { page: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2">
        <li className="text-text-muted">shop_production</li>
        <li aria-hidden="true" className="text-text-muted">
          /
        </li>
        <li aria-current="page" className="font-medium">
          {page}
        </li>
      </ol>
    </nav>
  );
}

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
        <Breadcrumb page={name} />
        <div className="ml-auto flex items-center gap-2">
          {selected.length > 0 && (
            <Button variant="ghost">
              <Delete16Regular />
              Delete {selected.length}
            </Button>
          )}
          <Button>
            <Filter16Regular />
            Filter
          </Button>
          <Button variant="primary">
            <Add16Regular />
            Add row
          </Button>
        </div>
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
        <Breadcrumb page={name} />
        <Button variant="primary" className="ml-auto">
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

export function DatabaseExample() {
  const [open, setOpen] = useState(["orders", "customers", "Failed payments"]);
  const [active, setActive] = useState<string | null>("orders");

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
    <Layout>
      <Sidebar collapse="hidden">
        <SidebarScroll>
          <nav aria-label="Tables" className="flex flex-col gap-0.5">
            {Object.entries(tables).map(([name, { count }]) => (
              <SidebarItem
                key={name}
                href="#"
                icon={<Table20Regular />}
                activeIcon={<Table20Filled />}
                label={name}
                trailing={count}
                active={name === active}
                onClick={(event) => {
                  event.preventDefault();
                  show(name);
                }}
              />
            ))}
          </nav>
        </SidebarScroll>
        <SidebarSeparator />
        <nav aria-label="Saved queries" className="flex flex-col gap-0.5">
          {Object.keys(queries).map((name) => (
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
      </Sidebar>
      <LayoutContent>
        <Tabs value={active} onValueChange={setActive}>
          <TabList aria-label="Open tabs" leading={<SidebarTrigger />}>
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
              {name in tables ? <TableView name={name} /> : <QueryView name={name} />}
            </TabPanel>
          ))}
          {open.length === 0 && (
            <p className="m-auto text-text-muted">Open a table from the sidebar.</p>
          )}
        </Tabs>
      </LayoutContent>
    </Layout>
  );
}
