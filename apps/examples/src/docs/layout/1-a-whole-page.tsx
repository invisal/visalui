import { Home20Regular } from "@fluentui/react-icons";
import {
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  Sidebar,
  SidebarItem,
  SidebarTrigger,
} from "@visaldb/design";

export default function Example() {
  return (
    <div className="h-80">
      <Layout>
        <Sidebar>
          <SidebarItem href="#" icon={<Home20Regular />} label="Home" active />
        </Sidebar>
        <LayoutContent>
          <LayoutHeader>
            <SidebarTrigger />
            <h1 className="font-medium">Home</h1>
          </LayoutHeader>
          <LayoutBody className="p-4">Hello</LayoutBody>
          <LayoutFooter>Up to date</LayoutFooter>
        </LayoutContent>
      </Layout>
    </div>
  );
}
