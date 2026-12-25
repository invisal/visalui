import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DatabaseExample } from "./examples/database";
import { MailExample } from "./examples/mail";
import "./theme.css";

const Example = location.pathname.startsWith("/email") ? MailExample : DatabaseExample;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="h-dvh">
      <Example />
    </div>
  </StrictMode>,
);
