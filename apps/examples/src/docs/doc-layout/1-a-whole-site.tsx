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
} from "@visaldb/design";

export default function Example() {
  return (
    <DocLayout>
      <DocHeader>
        <DocSidebarTrigger />
        <DocBrand>
          <a href="#">Visal</a>
        </DocBrand>
        <DocNav>
          <DocNavItem href="#" active>
            Docs
          </DocNavItem>
          <DocNavItem href="#">Blog</DocNavItem>
        </DocNav>
      </DocHeader>
      <DocSidebar>
        <DocSidebarGroup label="Getting started">
          <DocSidebarItem href="#">Install</DocSidebarItem>
          <DocSidebarItem href="#" active>
            Backups
          </DocSidebarItem>
        </DocSidebarGroup>
        <DocSidebarGroup label="Reference">
          <DocSidebarItem href="#">Command line</DocSidebarItem>
        </DocSidebarGroup>
      </DocSidebar>
      <DocMain>
        <Prose className="max-w-2xl">
          <h1>Backups</h1>
          <p>Every database is backed up once a day, and a backup is kept for 30 days.</p>
        </Prose>
      </DocMain>
      <DocFooter>
        <span className="mr-auto">© 2026 Visal</span>
        <a href="#">Privacy</a>
      </DocFooter>
    </DocLayout>
  );
}
