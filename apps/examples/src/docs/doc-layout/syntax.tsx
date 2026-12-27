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
  ThemeSwitcher,
} from "@visaldb/design";

// The page scrolls, not a part of it. The content is 16px, and what is around it 14px.
<DocLayout>
  <DocHeader>
    {/* Only on a small screen, where it opens the sidebar. */}
    <DocSidebarTrigger />
    {/* As wide as the sidebar, so the nav starts where the content does. */}
    <DocBrand>
      <a href="/">Name of the site</a>
    </DocBrand>
    <DocNav>
      <DocNavItem href="/docs" active>
        Docs
      </DocNavItem>
      {/* With a router: render={<Link to="/blog" />} instead of href. */}
      <DocNavItem href="/blog">Blog</DocNavItem>
    </DocNav>
    <ThemeSwitcher className="ml-auto" />
  </DocHeader>
  {/* Leave it out, and the content takes the whole width. */}
  <DocSidebar>
    <DocSidebarGroup label="Getting started">
      <DocSidebarItem href="/docs/install" active>
        Install
      </DocSidebarItem>
    </DocSidebarGroup>
  </DocSidebar>
  <DocMain>Content</DocMain>
  <DocFooter>Small print</DocFooter>
</DocLayout>;
