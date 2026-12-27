import {
  DocBrand,
  DocHeader,
  DocNav,
  DocNavItem,
  DocSidebarTrigger,
  ThemeSwitcher,
} from "@visaldb/design";

const places = [
  ["/blog", "Blog"],
  ["/illustrations", "Illustrations"],
  ["/components", "Components"],
  ["/database", "Dashboard"],
];

/** The header of the examples that are pages to read. Each is loaded on its own, so these are plain links. */
export function SiteHeader({ active }: { active: string }) {
  return (
    <DocHeader>
      <DocSidebarTrigger />
      <DocBrand>
        <a href="/blog">Visal</a>
      </DocBrand>
      <DocNav>
        {places.map(([href, name]) => (
          <DocNavItem key={href} href={href} active={href === active}>
            {name}
          </DocNavItem>
        ))}
      </DocNav>
      <ThemeSwitcher className="ml-auto" />
    </DocHeader>
  );
}
