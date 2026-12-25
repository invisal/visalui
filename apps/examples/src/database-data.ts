// Made-up sample data.
export type Column = { name: string; type: string; numeric?: boolean };
export type TableData = {
  count: string;
  columns: Column[];
  rows: (string | null)[][];
};

const col = (name: string, type = "text"): Column => ({
  name,
  type,
  numeric: /^(int|numeric)/.test(type),
});
const pick = <T,>(list: T[], i: number) => list[i % list.length];
const time = (i: number) => {
  const minutes = 962 - i * 17;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `2026-12-24 ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
};
const money = (i: number) => (((i * 7919) % 290000) / 100 + 24.5).toFixed(2);

const customers = [
  "Harbor Print Co.",
  "Lind Studio",
  "Beck & Daughters",
  "Nair Consulting",
  "Osei Hardware",
  "Weil Fotografie",
  "Reyes Catering",
];
const products = ["Desk lamp", "Paper tray", "Notebook, A5", "Wall clock", "Pen set"];
const statuses = ["paid", "paid", "failed", "paid", "pending", "paid", "refunded", "paid"];

const table = (
  count: string,
  columns: Column[],
  row: (i: number) => (string | number | null)[],
  length = 40,
): TableData => ({
  count,
  columns,
  rows: Array.from({ length }, (_, i) =>
    row(i).map((value) => (value === null ? null : String(value))),
  ),
});

export const tables: Record<string, TableData> = {
  customers: table(
    "8,214",
    [col("id", "int8"), col("name"), col("country"), col("created_at", "timestamp")],
    (i) => [8214 - i, pick(customers, i), pick(["DE", "SE", "GH", "IN", null], i), time(i)],
  ),
  orders: table(
    "10,482",
    [
      col("id", "int8"),
      col("customer"),
      col("status"),
      col("total", "numeric"),
      col("items", "int4"),
      col("created_at", "timestamp"),
      col("shipped_at", "timestamp"),
      col("note"),
    ],
    (i) => {
      const status = pick(statuses, i);
      return [
        10482 - i,
        pick(customers, i),
        status,
        money(i),
        (i % 6) + 1,
        time(i),
        status === "paid" && i > 7 ? "2026-12-24 17:00" : null,
        i % 9 === 3 ? "Leave at the front desk" : null,
      ];
    },
  ),
  order_items: table(
    "31,907",
    [col("id", "int8"), col("order_id", "int8"), col("product"), col("quantity", "int4")],
    (i) => [31907 - i, 10482 - Math.floor(i / 3), pick(products, i), (i % 4) + 1],
  ),
  payments: table(
    "10,377",
    [col("id", "int8"), col("order_id", "int8"), col("amount", "numeric"), col("method")],
    (i) => [10377 - i, 10482 - i, money(i), pick(["card", "card", "transfer"], i)],
  ),
  products: table(
    "642",
    [col("id", "int8"), col("name"), col("price", "numeric"), col("stock", "int4")],
    (i) => [642 - i, pick(products, i), money(i + 3), (i * 37) % 210],
  ),
  sessions: table(
    "96,120",
    [col("id", "int8"), col("customer_id", "int8"), col("started_at", "timestamp")],
    (i) => [96120 - i, 8214 - ((i * 13) % 900), time(i)],
  ),
};

// Plenty of extra tables, to see how a long sidebar scrolls.
for (const group of [
  "audit",
  "billing",
  "campaign",
  "inventory",
  "marketing_email_subscription",
  "return",
  "shipping",
  "staff",
  "supplier",
  "warehouse",
]) {
  for (const [i, kind] of ["events", "items", "logs", "notes", "rules", "tags"].entries()) {
    tables[`${group}_${kind}`] = table(
      ((group.length * 977 * (i + 3)) % 48000).toLocaleString("en-US"),
      [col("id", "int8"), col("name"), col("created_at", "timestamp")],
      (row) => [500 - row, pick(customers, row + i), time(row)],
    );
  }
}

export const queries: Record<string, string> = {
  "Failed payments": `select id, customer, total
from orders
where status = 'failed'
order by created_at desc;`,
  "Monthly revenue": `select date_trunc('month', created_at) as month, sum(total)
from orders
where status = 'paid'
group by month
order by month;`,
};

export const databases = [
  { name: "shop_production", engine: "PostgreSQL 17", size: "122 GB", region: "Frankfurt", backup: "Today, 03:00" },
  { name: "shop_staging", engine: "PostgreSQL 17", size: "8.4 GB", region: "Frankfurt", backup: "Today, 03:10" },
  { name: "analytics", engine: "PostgreSQL 16", size: "310 GB", region: "Dublin", backup: "Yesterday, 23:00" },
  { name: "blog", engine: "MySQL 8.4", size: "640 MB", region: "Singapore", backup: null },
];
