import { Breadcrumb, BreadcrumbItem } from "@visaldb/design";

export default function Example() {
  return (
    <Breadcrumb>
      <BreadcrumbItem href="#">Databases</BreadcrumbItem>
      <BreadcrumbItem>shop_production</BreadcrumbItem>
    </Breadcrumb>
  );
}
