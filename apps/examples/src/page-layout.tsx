import {
  Breadcrumb,
  BreadcrumbItem,
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutHeader,
  ThemeSwitcher,
} from "@visaldb/design";
import type { ComponentType } from "react";
import { Code, type Source } from "./component-page";
import DatabasePageUsage from "./database-page-usage";
import RowEncodingUsage from "./row-encoding-usage";

/*
 * Drawings that are not in the package, as few apps need them. These pages are where
 * to copy them from. The code shown is the files themselves, so it can't be out of date.
 */
const sources = import.meta.glob<Source>(["./database-page*.tsx", "./row-encoding*.tsx"], {
  eager: true,
  import: "default",
  query: "?code",
});

type DrawingProps = {
  name: string;
  description: string;
  /** Of the component. Its usage is beside it, with -usage in the name. */
  file: string;
  Usage: ComponentType;
};

function DrawingPage({ name, description, file, Usage }: DrawingProps) {
  return (
    <Layout>
      <LayoutContent className="ml-2">
        <LayoutHeader>
          <Breadcrumb>
            <BreadcrumbItem href="/components">Components</BreadcrumbItem>
            <BreadcrumbItem>{name}</BreadcrumbItem>
          </Breadcrumb>
          <ThemeSwitcher className="ml-auto" />
        </LayoutHeader>
        <LayoutBody>
          <div className="mx-auto flex max-w-4xl flex-col gap-12 p-6">
            <div className="flex flex-col gap-1">
              <h1 className="font-semibold">{name}</h1>
              <p className="text-text-muted">
                {description} It is not in the package: copy the component below into your app.
              </p>
            </div>
            <section aria-labelledby="usage" className="flex flex-col gap-3">
              <h2 id="usage" className="font-semibold">
                Usage
              </h2>
              <div className="overflow-hidden rounded-lg border border-line">
                <div className="border-b border-line p-6">
                  <Usage />
                </div>
                <Code source={sources[`./${file}-usage.tsx`]} />
              </div>
            </section>
            <section aria-labelledby="component" className="flex flex-col gap-3">
              <h2 id="component" className="font-semibold">
                Component
              </h2>
              <div className="overflow-hidden rounded-lg border border-line">
                <Code source={sources[`./${file}.tsx`]} />
              </div>
            </section>
          </div>
        </LayoutBody>
      </LayoutContent>
    </Layout>
  );
}

export const PageLayoutExample = () => (
  <DrawingPage
    name="DatabasePage"
    description="Draws what is where in one page of a database file."
    file="database-page"
    Usage={DatabasePageUsage}
  />
);

export const RowEncodingExample = () => (
  <DrawingPage
    name="RowEncoding"
    description="Draws the bytes of one row, field by field."
    file="row-encoding"
    Usage={RowEncodingUsage}
  />
);
