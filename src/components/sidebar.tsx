import {
  createContext,
  useContext,
  useId,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

type SidebarState = {
  id: string;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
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
  const state = useMemo(() => ({ id, collapsed, setCollapsed }), [id, collapsed]);
  return <SidebarContext value={state}>{children}</SidebarContext>;
}

/** 240px wide, or a 60px icon strip when collapsed. Icons do not move between the two. */
export function Sidebar({ className, ...props }: ComponentProps<"aside">) {
  const { id, collapsed } = useSidebar();
  return (
    <aside
      {...props}
      id={id}
      data-collapsed={collapsed || undefined}
      className={twMerge(
        "group/sidebar flex w-60 shrink-0 flex-col gap-3 overflow-x-hidden overflow-y-auto px-3 py-4",
        "transition-[width] duration-200 ease-out data-collapsed:w-15 motion-reduce:transition-none",
        className,
      )}
    />
  );
}

type SidebarItemProps = Omit<ComponentProps<"a">, "children"> & {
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
  const fade =
    "transition-opacity duration-200 group-data-collapsed/sidebar:opacity-0 motion-reduce:transition-none";
  return (
    <a
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={twMerge(
        "flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-md px-2 whitespace-nowrap text-text-muted",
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
