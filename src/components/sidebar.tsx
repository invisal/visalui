import { ScrollArea } from "@base-ui/react/scroll-area";
import { Search20Regular } from "@fluentui/react-icons";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";
import { Input } from "./input";

type SidebarState = {
  id: string;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** The menu level shown last, to know which way the next one slides. */
  lastLevel: RefObject<number | null>;
};

const SidebarContext = createContext<SidebarState | null>(null);

export function useSidebar() {
  const state = useContext(SidebarContext);
  if (!state) throw new Error("Sidebar parts must be used inside <Layout>");
  return state;
}

export function SidebarProvider({
  defaultCollapsed = false,
  children,
}: {
  defaultCollapsed?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const lastLevel = useRef<number | null>(null);
  const state = useMemo(
    () => ({ id, collapsed, setCollapsed, lastLevel }),
    [id, collapsed],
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

/** 240px wide when open. Icons do not move while it collapses. */
export function Sidebar({
  collapse = "icons",
  level = 0,
  className,
  children,
  ...props
}: SidebarProps) {
  const { id, collapsed } = useSidebar();
  const hidden = collapse === "hidden";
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
};

export function SidebarItem({
  icon,
  activeIcon = icon,
  label,
  trailing,
  active = false,
  className,
  ...props
}: SidebarItemProps) {
  const { collapsed } = useSidebar();
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest" });
  }, [active]);
  const fade =
    "transition-opacity duration-200 group-data-collapsed/sidebar:opacity-0 motion-reduce:transition-none";
  return (
    <a
      ref={ref}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={twMerge(
        "flex h-8 shrink-0 scroll-my-7 items-center gap-2.5 overflow-hidden rounded-md px-2 whitespace-nowrap text-text-muted",
        "hover:bg-text/4 hover:text-text",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        "aria-[current=page]:bg-sidebar-selected aria-[current=page]:font-medium aria-[current=page]:text-text",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="grid shrink-0 [&>svg]:size-5">
        {active ? activeIcon : icon}
      </span>
      <span className={twMerge("min-w-0 flex-1 truncate", fade)}>{label}</span>
      {trailing != null && (
        <span className={twMerge("text-xs font-normal text-text-muted tabular-nums", fade)}>{trailing}</span>
      )}
    </a>
  );
}

/** Filters the items below it. Its icon and text line up with theirs. */
export function SidebarSearch({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className="relative shrink-0">
      <Search20Regular
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-2 text-text-muted"
      />
      <Input
        type="search"
        className={twMerge(
          "pl-9.5 [&::-webkit-search-cancel-button]:hidden",
          className,
        )}
        {...props}
      />
    </div>
  );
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
          <div key={i} className="flex h-8 items-center gap-2.5 px-2">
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

/** Works anywhere inside Layout. */
export function SidebarTrigger({
  className,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Button>, "children">) {
  const { id, collapsed, setCollapsed } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Sidebar"
      aria-expanded={!collapsed}
      aria-controls={id}
      className={twMerge("-ml-1 [&>svg]:size-5", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setCollapsed(!collapsed);
      }}
      {...props}
    >
      <PanelIcon collapsed={collapsed} />
    </Button>
  );
}
