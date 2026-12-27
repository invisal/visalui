import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

/**
 * Text to read: an article, a changelog, help. Put plain tags in it, such as what
 * Markdown gives. Only the tags directly inside are styled, and the links, code and
 * bold in their text. Anything deeper is left as it is, so a chart or your own
 * component can go in a figure.
 */
export function Prose({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={twMerge(
        // Larger than the 14px of an app, as this is read for minutes and not glanced at.
        "flex flex-col gap-5 text-base leading-7",
        // Headings step up in size, as weight alone gets lost between paragraphs.
        "[&>h1]:text-4xl [&>h1]:leading-10 [&>h1]:font-semibold [&>h1]:tracking-tight",
        "[&>h2]:mt-8 [&>h2]:text-2xl [&>h2]:leading-8 [&>h2]:font-semibold [&>h2]:tracking-tight",
        "[&>h3]:mt-4 [&>h3]:text-lg [&>h3]:font-semibold",
        "[&>ol]:flex [&>ol]:list-decimal [&>ol]:flex-col [&>ol]:gap-1 [&>ol]:pl-6",
        "[&>ul]:flex [&>ul]:list-disc [&>ul]:flex-col [&>ul]:gap-1 [&>ul]:pl-6",
        "[&>blockquote]:border-l-2 [&>blockquote]:border-line-strong [&>blockquote]:pl-4 [&>blockquote]:text-text-muted",
        "[&>hr]:my-4 [&>hr]:border-line",
        "[&>pre]:overflow-x-auto [&>pre]:rounded-lg [&>pre]:border [&>pre]:border-line [&>pre]:bg-sidebar [&>pre]:p-4 [&>pre]:font-mono [&>pre]:text-sm",
        // What is in a figure keeps the size of an app, and so does its caption.
        "[&>figure]:my-2 [&>figure]:flex [&>figure]:flex-col [&>figure]:gap-2 [&>figure]:text-sm",
        "[&>figure>figcaption]:text-center [&>figure>figcaption]:text-text-muted",
        // The links, code and bold in the text. Not deeper, where they may be someone else's.
        "[&>:where(p,ul,ol,blockquote)_a]:rounded-sm [&>:where(p,ul,ol,blockquote)_a]:underline [&>:where(p,ul,ol,blockquote)_a]:underline-offset-4 [&>:where(p,ul,ol,blockquote)_a]:focus-visible:outline-2 [&>:where(p,ul,ol,blockquote)_a]:focus-visible:outline-offset-2 [&>:where(p,ul,ol,blockquote)_a]:focus-visible:outline-focus",
        "[&>:where(p,ul,ol,blockquote)_code]:rounded-sm [&>:where(p,ul,ol,blockquote)_code]:bg-selected [&>:where(p,ul,ol,blockquote)_code]:px-1 [&>:where(p,ul,ol,blockquote)_code]:py-0.5 [&>:where(p,ul,ol,blockquote)_code]:font-mono",
        "[&>:where(p,ul,ol,blockquote)_strong]:font-semibold",
        className,
      )}
      {...props}
    />
  );
}
