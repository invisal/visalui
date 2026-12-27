import { Checkmark16Regular, Copy16Regular } from "@fluentui/react-icons";
import { Button, toast } from "@visaldb/design";
import { useEffect, useState, type ComponentType } from "react";
import type { ComponentInfo } from "./component-list";

/*
 * One component: its syntax, and usages with their code. Both come from docs/<id>.
 * syntax.tsx is only shown and never runs. Every other file is a usage, named and
 * ordered by its file name. The code shown is the file itself, so it can't be out
 * of date.
 */
const examples = import.meta.glob<ComponentType>(["./docs/*/*.tsx", "!**/syntax.tsx"], {
  eager: true,
  import: "default",
});
export type Source = { code: string; html: string };
/** From the plugin in vite.config.ts. */
const sources = import.meta.glob<Source>("./docs/*/*.tsx", {
  eager: true,
  import: "default",
  query: "?code",
});

/** "./docs/button/2-with-an-icon.tsx" is "With an icon". */
function titleOf(path: string) {
  const words = path.replace(/^.*\/\d+-|\.tsx$/g, "").replaceAll("-", " ");
  return words[0].toUpperCase() + words.slice(1);
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Button
      size="icon-sm"
      aria-label={copied ? "Copied" : "Copy code"}
      className="m-2"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          toast.error("Could not copy the code.");
        }
      }}
    >
      {copied ? <Checkmark16Regular /> : <Copy16Regular />}
    </Button>
  );
}

export function Code({ source }: { source: Source }) {
  return (
    // Side by side, so the button never covers the code.
    <div className="flex items-start bg-sidebar">
      <div className="code min-w-0 flex-1" dangerouslySetInnerHTML={{ __html: source.html }} />
      <CopyButton text={source.code} />
    </div>
  );
}

export function ComponentPage({ id, name, description }: ComponentInfo) {
  const usages = Object.entries(examples).filter(([path]) => path.startsWith(`./docs/${id}/`));
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold">{name}</h1>
        <p className="text-text-muted">{description}</p>
      </div>
      <section aria-labelledby="syntax" className="flex flex-col gap-3">
        <h2 id="syntax" className="font-semibold">
          Syntax
        </h2>
        <div className="overflow-hidden rounded-lg border border-line">
          <Code source={sources[`./docs/${id}/syntax.tsx`]} />
        </div>
      </section>
      <section aria-labelledby="usage" className="flex flex-col gap-6">
        <h2 id="usage" className="font-semibold">
          Usage
        </h2>
        {usages.map(([path, Example]) => (
          <div key={path} className="flex flex-col gap-2">
            <h3 className="text-text-muted">{titleOf(path)}</h3>
            <div className="overflow-hidden rounded-lg border border-line">
              <div className="border-b border-line p-6">
                <Example />
              </div>
              <Code source={sources[path]} />
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
