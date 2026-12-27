import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Dismiss20Regular, Navigation20Regular } from "@fluentui/react-icons";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentProps,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

/** Of the sidebar and of the DocBrand above it. Their line is inside it, so the two line up. */
const column = "md:w-72";

const DocContext = createContext({ id: "", open: false, setOpen: (_open: boolean) => {} });

/**
 * The frame of pages to read: docs, a blog, help. For an app, use Layout. The header
 * is across the top, with the sidebar under it on the left, in the gray of an app's
 * sidebar. The whole page scrolls.
 * The content is 16px, to read. The header, the sidebar and the footer are 14px.
 */
export function DocLayout({ className, ...props }: ComponentProps<"div">) {
  const id = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  return (
    <DocContext value={useMemo(() => ({ id, open, setOpen }), [id, open])}>
      <div
        className={twMerge(
          // Without a DocSidebar the first column is empty, and takes no room.
          "grid min-h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr_auto] bg-content text-base text-text",
          className,
        )}
        {...props}
      />
    </DocContext>
  );
}

/** Stays at the top. From the left: a DocBrand, a DocNav, and actions. */
export function DocHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      className={twMerge(
        // What is around the content is 14px, like an app. Only the content is larger.
        "sticky top-0 z-20 col-span-full flex h-14 items-center gap-2 border-b border-line bg-content/85 px-4 text-sm backdrop-blur-md md:pr-6 md:pl-0",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The logo or the name of the site. It is the top of the sidebar's column, so the
 * DocNav starts where the content does.
 */
export function DocBrand({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      // The top of the sidebar: its width, its color, and its line. It covers the line under the header.
      className={twMerge(
        "flex shrink-0 items-center self-stretch text-base font-semibold max-md:mr-2",
        "md:mr-1 md:-mb-px md:border-r md:border-line md:bg-sidebar md:pl-6",
        column,
        className,
      )}
      {...props}
    />
  );
}

/** Opens the DocSidebar on a small screen, where it is hidden. Put it first in DocHeader. */
export function DocSidebarTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "children">) {
  const { id, open, setOpen } = useContext(DocContext);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Menu"
      aria-expanded={open}
      aria-controls={id}
      className={twMerge("-ml-1 md:hidden [&>svg]:size-5", className)}
      onClick={() => setOpen(!open)}
      {...props}
    >
      {open ? <Dismiss20Regular /> : <Navigation20Regular />}
    </Button>
  );
}

/** The few parts of the site, as links in a row. It scrolls sideways when they don't fit. */
export function DocNav({ "aria-label": label = "Site", className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      aria-label={label}
      className={twMerge("flex min-w-0 items-center gap-1 overflow-x-auto", className)}
      {...props}
    />
  );
}

type DocLinkProps = Omit<ComponentProps<"a">, "ref"> & {
  /** This is the page, or the part of the site, being looked at. */
  active?: boolean;
  /** Your router's link, such as render={<Link to="/blog" />}. */
  render?: useRender.RenderProp;
};

export function DocNavItem({ active = false, render, className, ...props }: DocLinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: twMerge(
          "flex h-9 shrink-0 items-center rounded-md px-3 whitespace-nowrap",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          active ? "font-medium" : "text-text-muted hover:bg-text/5 hover:text-text",
          className,
        ),
      },
      props,
    ),
  });
}

/**
 * The pages, on the left under the header. It stays in view while the page scrolls.
 * On a small screen it covers the page, and DocSidebarTrigger opens it.
 */
export function DocSidebar({
  "aria-label": label = "Pages",
  className,
  children,
  ...props
}: ComponentProps<"nav">) {
  const { id, open, setOpen } = useContext(DocContext);
  return (
    <nav
      id={id}
      aria-label={label}
      className={twMerge(
        "col-start-1 row-span-2 row-start-2 border-r border-line text-sm md:bg-sidebar",
        column,
        "max-md:fixed max-md:inset-x-0 max-md:top-14 max-md:bottom-0 max-md:z-10 max-md:overflow-y-auto max-md:border-r-0 max-md:bg-content",
        !open && "max-md:hidden",
        className,
      )}
      // Going somewhere closes it.
      onClick={(event) => (event.target as Element).closest("a") && setOpen(false)}
      {...props}
    >
      <div className="flex flex-col gap-7 px-3 py-6 md:sticky md:top-14 md:max-h-[calc(100dvh-3.5rem)] md:overflow-y-auto">
        {children}
      </div>
    </nav>
  );
}

/** Links that belong together, under a name. */
export function DocSidebarGroup({
  label,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { label: string }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={twMerge("flex flex-col gap-2", className)} {...props}>
      <div id={id} className="px-3 font-medium">
        {label}
      </div>
      {/* A line down the side of the links. The page being read darkens its part of it. */}
      <div className="ml-3 flex flex-col border-l border-line">{children}</div>
    </div>
  );
}

export function DocSidebarItem({ active = false, render, className, ...props }: DocLinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: twMerge(
          // Over the line of its group.
          "-ml-px flex min-h-7 items-center rounded-r-sm border-l py-1 pr-3 pl-4 max-md:min-h-11",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          active
            ? "border-text font-medium"
            : "border-transparent text-text-muted hover:border-line-strong hover:text-text",
          className,
        ),
      },
      props,
    ),
  });
}

/** The content, beside the sidebar. It takes the room that is left, so the footer is at the bottom. */
export function DocMain({ className, ...props }: ComponentProps<"main">) {
  return (
    <main className={twMerge("col-start-2 row-start-2 min-w-0 px-6 py-12", className)} {...props} />
  );
}

export function DocFooter({ className, ...props }: ComponentProps<"footer">) {
  return (
    <footer
      className={twMerge(
        "col-start-2 row-start-3 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-6 py-8 text-sm text-text-muted",
        className,
      )}
      {...props}
    />
  );
}
