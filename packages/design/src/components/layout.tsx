import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { PullToRefresh, type Refresh } from "./pull-to-refresh";
import { SidebarProvider } from "./sidebar";

type LayoutProps = ComponentProps<"div"> & {
  defaultSidebarCollapsed?: boolean;
};

/** Fills its parent. The content is a rounded panel inset on the sidebar color. */
export function Layout({
  className,
  defaultSidebarCollapsed,
  ...props
}: LayoutProps) {
  return (
    <SidebarProvider defaultCollapsed={defaultSidebarCollapsed}>
      <div
        className={twMerge("flex h-full bg-sidebar text-text", className)}
        {...props}
      />
    </SidebarProvider>
  );
}

/** No padding, so a header or table can reach the edges. */
export function LayoutContent({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      className={twMerge(
        "my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-content",
        // Edge to edge on a small screen, where the sidebar is a drawer.
        "max-md:m-0 max-md:rounded-none max-md:border-0",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Stays in place while LayoutBody scrolls. It is sticky with a solid color only for
 * iOS 26 and later, which blur the top of a home-screen app unless they find such a bar.
 */
export function LayoutHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      className={twMerge(
        "sticky top-0 flex h-11 pointer-coarse:h-14 shrink-0 items-center gap-2 border-b border-line bg-content px-4",
        className,
      )}
      {...props}
    />
  );
}

type LayoutBodyProps = ComponentProps<"div"> & {
  /**
   * Turns on pull to refresh for touch, for when the page itself does not scroll.
   * Return a message to say what went wrong. The children are put in a div.
   */
  onRefresh?: Refresh;
};

export function LayoutBody({
  onRefresh,
  className,
  children,
  ...props
}: LayoutBodyProps) {
  return (
    <div
      className={twMerge("relative min-h-0 flex-1 overflow-y-auto", className)}
      {...props}
    >
      {onRefresh ? (
        <PullToRefresh onRefresh={onRefresh}>{children}</PullToRefresh>
      ) : (
        children
      )}
    </div>
  );
}

/** Stays in place under LayoutBody. For row counts, paging and status. */
export function LayoutFooter({ className, ...props }: ComponentProps<"footer">) {
  return (
    <footer
      className={twMerge(
        "flex h-9 pointer-coarse:h-12 shrink-0 items-center gap-2 border-t border-line px-4 text-xs text-text-muted",
        className,
      )}
      {...props}
    />
  );
}
