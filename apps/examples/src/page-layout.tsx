import {
  Breadcrumb,
  BreadcrumbItem,
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutHeader,
  ThemeSwitcher,
} from "@visaldb/design";
import { Code, type Source } from "./component-page";
import Usage from "./database-page-usage";

/*
 * A drawing that is not in the package, as few apps need it. This page is where to
 * copy it from. The code shown is the files themselves, so it can't be out of date.
 */
const sources = import.meta.glob<Source>("./database-page*.tsx", {
  eager: true,
  import: "default",
  query: "?code",
});

export function PageLayoutExample() {
  return (
    <Layout>
      <LayoutContent className="ml-2">
        <LayoutHeader>
          <Breadcrumb>
            <BreadcrumbItem href="/components">Components</BreadcrumbItem>
            <BreadcrumbItem>DatabasePage</BreadcrumbItem>
          </Breadcrumb>
          <ThemeSwitcher className="ml-auto" />
        </LayoutHeader>
        <LayoutBody>
          <div className="mx-auto flex max-w-4xl flex-col gap-12 p-6">
            <div className="flex flex-col gap-1">
              <h1 className="font-semibold">DatabasePage</h1>
              <p className="text-text-muted">
                Draws what is where in one page of a database file. It is not in the package: copy
                the component below into your app.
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
                <Code source={sources["./database-page-usage.tsx"]} />
              </div>
            </section>
            <section aria-labelledby="component" className="flex flex-col gap-3">
              <h2 id="component" className="font-semibold">
                Component
              </h2>
              <div className="overflow-hidden rounded-lg border border-line">
                <Code source={sources["./database-page.tsx"]} />
              </div>
            </section>
          </div>
        </LayoutBody>
      </LayoutContent>
    </Layout>
  );
}
