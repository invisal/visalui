import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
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

/** With href or render it is a link. Without, it is the current page. */
export function BreadcrumbItem({
  href,
  render,
  className,
  ...props
}: Omit<ComponentProps<"a">, "ref"> & {
  /** Your router's link, such as render={<Link to="/databases" />}. */
  render?: useRender.RenderProp;
}) {
  const link = href !== undefined || render !== undefined;
  const element = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        href,
        "aria-current": link ? undefined : "page",
        className: twMerge(
          "truncate rounded-sm",
          link
            ? "text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            : "font-medium",
          className,
        ),
      },
      props,
    ),
  });
  return (
    <li className="flex min-w-0 items-center gap-2 not-first:before:text-text-muted not-first:before:content-['/'/'']">
      {element}
    </li>
  );
}
