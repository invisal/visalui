import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { Dismiss12Regular } from "@fluentui/react-icons";
import type { ComponentProps, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

/** Open documents, one tab each. Fills LayoutContent. */
export function Tabs({
  className,
  ...props
}: WithClassName<ComponentProps<typeof BaseTabs.Root>>) {
  return (
    <BaseTabs.Root
      className={twMerge("flex min-h-0 flex-1 flex-col", className)}
      {...props}
    />
  );
}

type TabListProps = WithClassName<ComponentProps<typeof BaseTabs.List>> & {
  /** Before the tabs, such as SidebarTrigger. */
  leading?: ReactNode;
  /** After the tabs, such as a button that opens a new one. */
  trailing?: ReactNode;
};

// Each piece draws its own part of the bottom line, so the active tab can leave a gap.
export function TabList({
  leading,
  trailing,
  className,
  ...props
}: TabListProps) {
  return (
    <div className="flex h-10 shrink-0 bg-sidebar">
      {leading && (
        <div className="flex items-center border-b border-line px-4">
          {leading}
        </div>
      )}
      <BaseTabs.List
        className={twMerge(
          "flex min-w-0 overflow-x-auto [scrollbar-width:none]",
          leading ? "border-l border-line" : "",
          className,
        )}
        {...props}
      />
      <div className="flex flex-1 items-center border-b border-line px-1">
        {trailing}
      </div>
    </div>
  );
}

type TabProps = Omit<
  WithClassName<ComponentProps<typeof BaseTabs.Tab>>,
  "children"
> & {
  icon?: ReactNode;
  label: string;
  /** Adds a close button. Middle click and the Delete key also close the tab. */
  onClose?: () => void;
};

export function Tab({ icon, label, onClose, className, ...props }: TabProps) {
  return (
    <div className="group/tab relative flex shrink-0 border-r border-b border-line text-text-muted hover:text-text has-data-active:border-b-content has-data-active:bg-content has-data-active:text-text">
      <BaseTabs.Tab
        className={twMerge(
          "flex items-center gap-2 pl-3 whitespace-nowrap [&>svg]:size-4 [&>svg]:shrink-0",
          onClose ? "pr-9" : "pr-3",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          className,
        )}
        onKeyDown={(event) => {
          if (event.key === "Delete") onClose?.();
        }}
        onAuxClick={(event) => {
          if (event.button === 1) onClose?.();
        }}
        {...props}
      >
        {icon}
        {label}
      </BaseTabs.Tab>
      {onClose && (
        <button
          type="button"
          // Keyboard users close with Delete, so Tab does not stop here.
          tabIndex={-1}
          aria-label={`Close ${label}`}
          onClick={onClose}
          className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-sm text-text-muted opacity-0 group-hover/tab:opacity-100 group-has-data-active/tab:opacity-100 hover:bg-text/8 hover:text-text"
        >
          <Dismiss12Regular />
        </button>
      )}
    </div>
  );
}

export function TabPanel({
  className,
  ...props
}: WithClassName<ComponentProps<typeof BaseTabs.Panel>>) {
  return (
    <BaseTabs.Panel
      className={twMerge("flex min-h-0 flex-1 flex-col outline-none", className)}
      {...props}
    />
  );
}
