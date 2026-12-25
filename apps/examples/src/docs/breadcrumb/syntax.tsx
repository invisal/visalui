import { Breadcrumb, BreadcrumbItem } from "@visaldb/design";

<Breadcrumb>
  <BreadcrumbItem href="/databases">Databases</BreadcrumbItem>
  {/* With a router: render={<Link to="/databases" />} instead of href. */}
  <BreadcrumbItem>shop_production</BreadcrumbItem>
</Breadcrumb>;
