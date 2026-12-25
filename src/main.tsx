import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DatabaseExample } from "./examples/database";
import { MailExample } from "./examples/mail";
import "./theme.css";

const Example = location.pathname === "/email" ? MailExample : DatabaseExample;

// Preview only: both themes at once.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="grid h-dvh grid-cols-1 grid-rows-2">
      <div className="min-h-0">
        <Example />
      </div>
      <div className="dark min-h-0">
        <Example />
      </div>
    </div>
  </StrictMode>,
);
