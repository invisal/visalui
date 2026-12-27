import {
  DocBrand,
  DocFooter,
  DocHeader,
  DocLayout,
  DocMain,
  DocNav,
  DocNavItem,
  DocSidebar,
  DocSidebarGroup,
  DocSidebarItem,
  DocSidebarTrigger,
  Prose,
  ThemeSwitcher,
} from "@visaldb/design";
import { DatabasePage, type PagePart } from "./database-page";
import { RowEncoding, type RowGroup } from "./row-encoding";

/* An article: a title, sections of text, and drawings between them. Prose styles the tags. */

// The drawings are not to scale.
const pageHeader: PagePart[] = [{ label: "Page header", size: 96, color: "blue" }];
const pointers: PagePart[] = [1, 2, 3, 4, 5, 6].map(() => ({ size: 8, color: "amber" }));
const rows: PagePart[] = [40, 32, 40, 40, 40, 40].map((size) => ({ label: "Row", size }));
const subtle = <Part extends object>(parts: Part[]) =>
  parts.map((part) => ({ ...part, subtle: true }));

const rowHeader: RowGroup = {
  label: "Header",
  fields: [
    { label: "Header size", value: "04", bytes: 1 },
    { label: "Type of name", value: "17", bytes: 1, color: "blue" },
    { label: "Type of age", value: "01", bytes: 1, color: "green" },
    { label: "Type of email", value: "00", bytes: 1, color: "amber" },
  ],
};
const rowBody: RowGroup = {
  label: "Body",
  fields: [
    { label: "name", value: "Alice", bytes: 5, color: "blue" },
    { label: "age", value: "1E", bytes: 1, color: "green" },
  ],
};
const subtleGroup = (group: RowGroup): RowGroup => ({ ...group, fields: subtle(group.fields) });

export function BlogExample() {
  return (
    <DocLayout>
      <DocHeader>
        <DocSidebarTrigger />
        <DocBrand>
          <a href="/blog">Visal</a>
        </DocBrand>
        <DocNav>
          <DocNavItem href="/blog" active>
            Blog
          </DocNavItem>
          <DocNavItem href="/components">Components</DocNavItem>
          <DocNavItem href="/database">Dashboard</DocNavItem>
        </DocNav>
        <ThemeSwitcher className="ml-auto" />
      </DocHeader>
      <DocSidebar aria-label="Articles">
        <DocSidebarGroup label="How storage works">
          <DocSidebarItem href="#">A file of pages</DocSidebarItem>
          <DocSidebarItem href="/blog" active>
            Where a row lives on disk
          </DocSidebarItem>
          <DocSidebarItem href="#">When a page is full</DocSidebarItem>
        </DocSidebarGroup>
        <DocSidebarGroup label="Releases">
          <DocSidebarItem href="#">Backups are now free</DocSidebarItem>
          <DocSidebarItem href="#">A faster dashboard</DocSidebarItem>
        </DocSidebarGroup>
      </DocSidebar>
      <DocMain>
        <article className="mx-auto max-w-2xl">
          <Prose>
          <h1>Where a row lives on disk</h1>
          <p className="-mt-2 mb-4 text-text-muted">
            <time dateTime="2026-12-27">December 27, 2026</time> · 4 min read
          </p>

          <p>
            A SQLite database is one file, and the file is a list of pages of the same size.
            Everything is stored in pages: tables, indexes, and the list of pages nobody uses. To
            read one row, the database finds its page, and then finds the row inside it. This
            article is about that second step.
          </p>

          <h2>A page starts with a header</h2>
          <p>
            The first bytes of a page say what kind of page it is and how many rows it holds.
            After the header comes a list of pointers, one for each row. A pointer is two bytes:
            how far into the page its row starts.
          </p>
          <figure>
            <DatabasePage size={1280} head={[...pageHeader, ...pointers]} />
            <figcaption>The header, and a pointer for each of six rows.</figcaption>
          </figure>
          <p>
            The pointers are kept in the order of the rows’ keys. That is what makes a page fast
            to search: the database looks at the pointer in the middle, follows it, and knows
            which half to go on with.
          </p>

          <h2>Rows fill it from the end</h2>
          <p>
            The rows themselves are written at the other end of the page. The first row goes at
            the very end, and each new one is put before it. The pointers grow forward and the
            rows grow backward, so the free space is always one piece in the middle.
          </p>
          <figure>
            <DatabasePage size={1280} head={subtle([...pageHeader, ...pointers])} tail={rows} />
            <figcaption>Six rows at the end. The page is full when the two sides meet.</figcaption>
          </figure>
          <p>
            A row can be any length, so the rows are not in order of their keys, only the
            pointers are. Putting a new row between two others moves a few pointers of two bytes
            each, and no rows.
          </p>

          <h2>Inside one row</h2>
          <p>
            A row is also in two parts. Take a table of <code>name</code>, <code>age</code> and{" "}
            <code>email</code>, and a row of <code>'Alice'</code>, <code>30</code> and{" "}
            <code>NULL</code>. Its header has one number for each column, which says what type
            the value is and how long.
          </p>
          <figure>
            <RowEncoding groups={[rowHeader, subtleGroup(rowBody)]} />
            <figcaption>The header: its own size, and then a type for each column.</figcaption>
          </figure>
          <p>
            <code>17</code> is text of five bytes, and <code>01</code> is a whole number of one
            byte. <code>00</code> is NULL, which is why the body has only two values: the header
            already said everything there is to say about the email.
          </p>
          <figure>
            <RowEncoding groups={[subtleGroup(rowHeader), rowBody]} />
            <figcaption>The body: the values, in the same order and with nothing between them.</figcaption>
          </figure>
          <p>
            Nothing in the body says where a value ends. To read the age, the database adds up
            the lengths before it from the header, and starts there. This is also why a row of
            three small values takes ten bytes and not the width of its columns.
          </p>
          </Prose>
        </article>
      </DocMain>
      <DocFooter>
        <span className="mr-auto">© 2026 Visal</span>
        <a href="/components">Components</a>
        <a href="/database">Dashboard</a>
      </DocFooter>
    </DocLayout>
  );
}
