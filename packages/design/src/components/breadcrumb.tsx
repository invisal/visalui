import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

/** Where you are, and the way back up. The last item is the current page. */
export function Breadcrumb({ children }: { children: ComponentProps<"ol">["children"] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-2">{children}</ol>
    </nav>
  );
}

/** With href it is a link. Without, it is the current page. */
export function BreadcrumbItem({ href, className, ...props }: ComponentProps<"a">) {
  return (
    <li className="flex min-w-0 items-center gap-2 not-first:before:text-text-muted not-first:before:content-['/'/'']">
      <a
        href={href}
        aria-current={href ? undefined : "page"}
        className={twMerge(
          "truncate rounded-sm",
          href
            ? "text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            : "font-medium",
          className,
        )}
        {...props}
      />
    </li>
  );
}
