import {
  DocLayout,
  DocMain,
  DocSidebar,
  DocSidebarGroup,
  DocSidebarItem,
  Prose,
} from "@visaldb/design";
import type { ComponentType } from "react";
import { Code, type Source } from "./component-page";
import { linkTo, usePath } from "./navigation";
import { SiteHeader } from "./site-header";

/*
 * Drawings that explain how a database works. They are not in the package, as few
 * apps need them: each page here is where to copy one from. A drawing is two files
 * in illustrations/, the component and its usage, and the code shown is the files
 * themselves, so it can't be out of date.
 */
const usages = import.meta.glob<ComponentType>("./illustrations/*-usage.tsx", {
  eager: true,
  import: "default",
});
const sources = import.meta.glob<Source>("./illustrations/*.tsx", {
  eager: true,
  import: "default",
  query: "?code",
});

/** The id is the URL, and the name of the file. */
const drawings = [
  {
    id: "database-page",
    name: "DatabasePage",
    description: "What is where in one page of a database file.",
  },
  {
    id: "row-encoding",
    name: "RowEncoding",
    description: "The bytes of one row, field by field.",
  },
  {
    id: "b-tree",
    name: "BTree",
    description: "A B+ tree, and how a write copies the way to a leaf and shares the rest.",
  },
];
type Drawing = (typeof drawings)[number];

const box = "overflow-hidden rounded-lg border border-line text-sm";

function Preview({ id }: Drawing) {
  const Usage = usages[`./illustrations/${id}-usage.tsx`];
  return (
    <div className="p-6">
      <Usage />
    </div>
  );
}

function Overview() {
  return (
    <Prose>
      <h1>Illustrations</h1>
      <p>
        Drawings that explain how a database works, in the style of the components. They are not
        in the package. Open one to copy its code into your app.
      </p>
      {drawings.map((drawing) => (
        <section key={drawing.id} className="mt-8 flex flex-col gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">
            <a
              {...linkTo(`/illustrations/${drawing.id}`)}
              className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {drawing.name}
            </a>
          </h2>
          <p className="text-text-muted">{drawing.description}</p>
          <div className={box}>
            <Preview {...drawing} />
          </div>
        </section>
      ))}
    </Prose>
  );
}

function DrawingPage(drawing: Drawing) {
  const { id, name, description } = drawing;
  return (
    <Prose>
      <h1>{name}</h1>
      <p>{description} Copy the component below into your app. It needs Tailwind and the theme.</p>
      <h2>Usage</h2>
      <div className={box}>
        <div className="border-b border-line">
          <Preview {...drawing} />
        </div>
        <Code source={sources[`./illustrations/${id}-usage.tsx`]} />
      </div>
      <h2>Component</h2>
      <div className={box}>
        <Code source={sources[`./illustrations/${id}.tsx`]} />
      </div>
    </Prose>
  );
}

export function IllustrationsExample() {
  const [, , id] = usePath().split("/");
  const drawing = drawings.find((other) => other.id === id);
  return (
    <DocLayout>
      <SiteHeader active="/illustrations" />
      <DocSidebar aria-label="Illustrations">
        <DocSidebarGroup label="Illustrations">
          <DocSidebarItem {...linkTo("/illustrations")} active={!drawing}>
            Overview
          </DocSidebarItem>
          {drawings.map((other) => (
            <DocSidebarItem
              key={other.id}
              {...linkTo(`/illustrations/${other.id}`)}
              active={other === drawing}
            >
              {other.name}
            </DocSidebarItem>
          ))}
        </DocSidebarGroup>
      </DocSidebar>
      <DocMain>
        {/* A new one for each page, so nothing of the last one is kept. */}
        <div key={drawing?.id} className="mx-auto max-w-3xl">
          {drawing ? <DrawingPage {...drawing} /> : <Overview />}
        </div>
      </DocMain>
    </DocLayout>
  );
}
