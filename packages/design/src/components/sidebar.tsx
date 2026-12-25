import { Drawer } from "@base-ui/react/drawer";
import { mergeProps } from "@base-ui/react/merge-props";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { useRender } from "@base-ui/react/use-render";
import { Navigation20Regular } from "@fluentui/react-icons";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

type SidebarState = {
  id: string;
  /** On a small screen the sidebar is a drawer over the content. */
  small: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Only on larger screens. A closed drawer is gone, not collapsed. */
  collapsed: boolean;
  /** The menu level shown last, to know which way the next one slides. */
  lastLevel: RefObject<number | null>;
};

const SidebarContext = createContext<SidebarState | null>(null);

export function useSidebar() {
  const state = useContext(SidebarContext);
  if (!state) throw new Error("Sidebar parts must be used inside <Layout>");
  return state;
}

// The same width as Tailwind's max-md. Made when first used, as servers have no screen.
const smallScreen = () => matchMedia("(width < 48rem)");

function subscribe(onChange: () => void) {
  const query = smallScreen();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function SidebarProvider({
  defaultCollapsed = false,
  children,
}: {
  defaultCollapsed?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const small = useSyncExternalStore(
    subscribe,
    () => smallScreen().matches,
    () => false,
  );
  const [expanded, setExpanded] = useState(!defaultCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // So the drawer is not still open after turning a tablet and back.
  if (!small && drawerOpen) setDrawerOpen(false);
  const lastLevel = useRef<number | null>(null);
  const state = useMemo(
    () => ({
      id,
      small,
      open: small ? drawerOpen : expanded,
      setOpen: small ? setDrawerOpen : setExpanded,
      collapsed: !small && !expanded,
      lastLevel,
    }),
    [id, small, drawerOpen, expanded],
  );
  return <SidebarContext value={state}>{children}</SidebarContext>;
}

type SidebarProps = ComponentProps<"aside"> & {
  /**
   * What stays when collapsed: a 60px icon strip, or nothing. Use "hidden" when
   * the icons are all alike, such as a list of tables.
   */
  collapse?: "icons" | "hidden";
  /**
   * How deep this menu is: 0 for the front page, 1 for a menu opened from it.
   * Deeper menus slide in from the right, and going back slides from the left.
   */
  level?: number;
};

/**
 * 240px wide when open. Icons do not move while it collapses. On a small screen
 * it is a drawer, which closes with a swipe, Escape, or by choosing an item.
 */
export function Sidebar({
  collapse = "icons",
  level = 0,
  className,
  children,
  ...props
}: SidebarProps) {
  const { id, small, open, setOpen, collapsed } = useSidebar();
  const hidden = collapse === "hidden";
  const drawer = useRef<HTMLDivElement>(null);
  if (small)
    return (
      <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="left">
        {/* Stays while closed, so what it loads and where it scrolled to do too. */}
        <Drawer.Portal keepMounted>
          <Drawer.Backdrop className="fixed inset-0 z-20 bg-black/40 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0" />
          <Drawer.Viewport className="fixed inset-0 z-20 flex">
            <Drawer.Popup
              ref={drawer}
              id={id}
              aria-label="Sidebar"
              // Not the search field, which would bring up the keyboard.
              initialFocus={drawer}
              // Moves with transform, as Base UI does during a swipe. Tailwind's
              // translate is a separate property, so the two would add up.
              className="group/sidebar h-full w-72 max-w-[85vw] [transform:translateX(var(--drawer-swipe-movement-x))] border-r border-line bg-sidebar text-text shadow-xl outline-none transition-transform duration-200 ease-out data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)] data-swiping:duration-0 motion-reduce:transition-none"
              onClick={(event) => {
                if ((event.target as Element).closest("a")) setOpen(false);
              }}
            >
              <Drawer.Content
                className={twMerge("flex h-full flex-col gap-3 overflow-y-auto px-3 py-4", className)}
              >
                {children}
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    );
  return (
    <aside
      {...props}
      id={id}
      data-collapsed={collapsed || undefined}
      // Keeps hidden items out of reach of the keyboard and screen readers.
      inert={hidden && collapsed}
      className={twMerge(
        "group/sidebar flex w-60 shrink-0 justify-end overflow-clip",
        "transition-[width] duration-200 ease-out motion-reduce:transition-none",
        // Hidden leaves 8px, the same gap the content has on its other sides.
        hidden ? "data-collapsed:w-2" : "data-collapsed:w-15",
        className,
      )}
    >
      <SidebarMenu key={level} level={level} hidden={hidden}>
        {children}
      </SidebarMenu>
    </aside>
  );
}

function SidebarMenu({
  level,
  hidden,
  children,
}: {
  level: number;
  hidden: boolean;
  children: ReactNode;
}) {
  const { lastLevel } = useSidebar();
  // Decided once, when this menu appears. The very first menu does not slide.
  const [from] = useState(() => {
    const last = lastLevel.current;
    if (last === null || last === level) return null;
    return level > last ? "24px" : "-24px";
  });
  useEffect(() => {
    lastLevel.current = level;
  }, [lastLevel, level]);
  return (
    <div
      style={from ? ({ "--sidebar-enter-from": from } as CSSProperties) : undefined}
      className={twMerge(
        "flex shrink-0 flex-col gap-3 overflow-x-hidden overflow-y-auto px-3 py-4",
        from && "animate-sidebar-enter motion-reduce:animate-none",
        hidden
          ? "w-60 transition-opacity duration-200 group-data-collapsed/sidebar:opacity-0 motion-reduce:transition-none"
          : "w-full",
      )}
    >
      {children}
    </div>
  );
}

/**
 * A long group that scrolls by itself, so the groups around it stay in view.
 * It is only as tall as its items until space runs out. The scrollbar floats
 * over the edge and shows on hover.
 */
export function SidebarScroll({ children }: { children: ReactNode }) {
  return (
    <ScrollArea.Root className="relative -mx-3 flex min-h-8 shrink flex-col">
      <ScrollArea.Viewport
        data-sidebar-scroll=""
        className="min-h-0 overscroll-contain px-3 outline-none"
        style={{
          // Fades whichever edge has more items beyond it.
          maskImage: `linear-gradient(to bottom,
            transparent, black min(24px, var(--scroll-area-overflow-y-start, 0px)),
            black calc(100% - min(24px, var(--scroll-area-overflow-y-end, 0px))), transparent)`,
        }}
      >
        {children}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className="flex w-2 justify-center py-1 opacity-0 transition-opacity data-hovering:opacity-100 data-scrolling:opacity-100">
        <ScrollArea.Thumb className="w-1 rounded-full bg-text/25 hover:bg-text/40" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}

type SidebarItemProps = Omit<ComponentProps<"a">, "children" | "ref"> & {
  /** Shown at 20px, so use an icon drawn for that size. */
  icon: ReactNode;
  /** Replaces icon while active, usually its filled version. */
  activeIcon?: ReactNode;
  label: string;
  /** Shown at the right edge, such as an unread count. */
  trailing?: ReactNode;
  active?: boolean;
  /** Your router's link, such as render={<Link to="/sent" />}. */
  render?: useRender.RenderProp;
};

export function SidebarItem({
  icon,
  activeIcon = icon,
  label,
  trailing,
  active = false,
  render,
  className,
  ...props
}: SidebarItemProps) {
  const { collapsed, open } = useSidebar();
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    // Not scrollIntoView, which would also scroll the page around the sidebar.
    const list = ref.current?.closest("[data-sidebar-scroll]");
    if (!active || !list) return;
    const item = ref.current!.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    if (item.top < view.top) list.scrollTop -= view.top - item.top;
    else if (item.bottom > view.bottom) list.scrollTop += item.bottom - view.bottom;
  }, [active, open]);
  const fade =
    "transition-opacity duration-200 group-data-collapsed/sidebar:opacity-0 motion-reduce:transition-none";
  const content = (
    <>
      <span aria-hidden="true" className="grid shrink-0 [&>svg]:size-5">
        {active ? activeIcon : icon}
      </span>
      <span className={twMerge("min-w-0 flex-1 truncate", fade)}>{label}</span>
      {trailing != null && (
        <span className={twMerge("text-xs font-normal text-text-muted tabular-nums", fade)}>{trailing}</span>
      )}
    </>
  );
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        title: collapsed ? label : undefined,
        className: twMerge(
          "flex h-8 shrink-0 scroll-my-7 items-center max-md:h-11 gap-2.5 overflow-hidden rounded-md px-2 whitespace-nowrap text-text-muted",
          "hover:bg-text/4 hover:text-text",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          "aria-[current=page]:bg-sidebar-selected aria-[current=page]:font-medium aria-[current=page]:text-text",
          className,
        ),
        children: content,
      },
      props,
    ),
  });
}

const skeletonWidths = ["w-20", "w-28", "w-16", "w-24"];

/**
 * Stands in for items that are still loading, at the same size, so nothing
 * moves when they arrive. Only shows if loading takes longer than 0.2 seconds.
 */
export function SidebarSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" className="animate-late-fade-in">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true" className="flex flex-col gap-0.5">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex h-8 items-center gap-2.5 px-2 max-md:h-11">
            <div className="size-5 shrink-0 rounded-sm bg-text/8" />
            <div
              className={twMerge(
                "h-3 rounded-sm bg-text/8 group-data-collapsed/sidebar:hidden",
                skeletonWidths[i % skeletonWidths.length],
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Divides groups of items. */
export function SidebarSeparator({ className, ...props }: ComponentProps<"hr">) {
  return (
    <hr
      className={twMerge("mx-2 shrink-0 border-t border-line", className)}
      {...props}
    />
  );
}

/** Drawn to match Fluent's 20px icons. The tinted pane narrows with the sidebar. */
function PanelIcon({ collapsed }: { collapsed: boolean }) {
  const motion =
    "transition-transform duration-200 ease-out motion-reduce:transition-none";
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
      {/* 6px wide, so half its width is the 3px the divider moves. */}
      <path
        d="M8.5 4.5h-4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h4z"
        fill="currentColor"
        fillOpacity={0.25}
        stroke="none"
        className={twMerge(
          "origin-left [transform-box:fill-box]",
          motion,
          collapsed && "scale-x-50",
        )}
      />
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
      <path
        d="M8.5 4.5v11"
        className={twMerge(motion, collapsed && "-translate-x-[3px]")}
      />
    </svg>
  );
}

/** Works anywhere inside Layout. A hamburger on small screens. */
export function SidebarTrigger({
  className,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Button>, "children">) {
  const { id, small, open, setOpen } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Sidebar"
      aria-expanded={open}
      aria-controls={id}
      className={twMerge(
        "relative -ml-1 [&>svg]:size-5",
        // A finger needs a bigger target than the button looks.
        "max-md:after:absolute max-md:after:-inset-1.5",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open);
      }}
      {...props}
    >
      {small ? <Navigation20Regular /> : <PanelIcon collapsed={!open} />}
    </Button>
  );
}
