import {
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  Sidebar,
  SidebarTrigger,
} from "@visaldb/design";

// Fills its parent, so give that a height, such as "h-dvh".
<Layout defaultSidebarCollapsed={false}>
  <Sidebar>Navigation</Sidebar>
  <LayoutContent>
    <LayoutHeader>
      <SidebarTrigger />
      Title
    </LayoutHeader>
    {/* Only this part scrolls. onRefresh turns on pull to refresh for touch. */}
    <LayoutBody onRefresh={async () => {}}>Content</LayoutBody>
    <LayoutFooter>Status</LayoutFooter>
  </LayoutContent>
</Layout>;
