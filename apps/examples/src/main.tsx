import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BlogExample } from "./blog";
import { ComponentsPage } from "./components";
import { DatabaseExample } from "./database";
import { MailExample } from "./mail";
import { PageLayoutExample, RowEncodingExample } from "./page-layout";
import "./main.css";

const examples = {
  email: MailExample,
  blog: BlogExample,
  components: ComponentsPage,
  page: PageLayoutExample,
  row: RowEncodingExample,
};
const [, name] = location.pathname.split("/");
const Example = examples[name as keyof typeof examples] ?? DatabaseExample;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="h-dvh">
      <Example />
    </div>
  </StrictMode>,
);
