import {
  Add16Regular,
  Airplane20Regular,
  Archive16Regular,
  Archive20Regular,
  Delete16Regular,
  Delete20Regular,
  Drafts20Regular,
  MailInbox20Filled,
  MailInbox20Regular,
  People20Regular,
  Receipt20Regular,
  Send20Regular,
} from "@fluentui/react-icons";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "./components/button";
import {
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutHeader,
} from "./components/layout";
import {
  Sidebar,
  SidebarItem,
  SidebarSeparator,
  SidebarTrigger,
} from "./components/sidebar";
import "./theme.css";

function Example({ name }: { name: string }) {
  return (
    <Layout>
      <Sidebar>
        <nav aria-label="Mailboxes" className="flex flex-col gap-0.5">
          <SidebarItem
            href="#"
            icon={<MailInbox20Regular />}
            activeIcon={<MailInbox20Filled />}
            label="Inbox"
            trailing="12"
            active
          />
          <SidebarItem href="#" icon={<Drafts20Regular />} label="Drafts" trailing="4" />
          <SidebarItem href="#" icon={<Send20Regular />} label="Sent" />
          <SidebarItem href="#" icon={<Archive20Regular />} label="Archive" />
          <SidebarItem href="#" icon={<Delete20Regular />} label="Trash" />
        </nav>
        <SidebarSeparator />
        <nav aria-label="Labels" className="flex flex-col gap-0.5">
          <SidebarItem href="#" icon={<People20Regular />} label="Clients" trailing="18" />
          <SidebarItem href="#" icon={<Receipt20Regular />} label="Invoices" trailing="7" />
          <SidebarItem href="#" icon={<Airplane20Regular />} label="Travel" />
        </nav>
      </Sidebar>
      <LayoutContent>
        <LayoutHeader>
          <SidebarTrigger />
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2">
              <li>
                <a href="#" className="text-text-muted hover:text-text">
                  Mail
                </a>
              </li>
              <li aria-hidden="true" className="text-text-muted">
                /
              </li>
              <li aria-current="page" className="font-medium">
                {name}
              </li>
            </ol>
          </nav>
        </LayoutHeader>
        <LayoutBody className="p-6">
          <h1 className="text-xl font-semibold">{name}</h1>
          <p className="mt-1 text-text-muted">Buttons</p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Button variant="primary">Send</Button>
            <Button>Save draft</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="primary">
              <Add16Regular aria-hidden="true" />
              New message
            </Button>
            <Button>
              <Archive16Regular aria-hidden="true" />
              Archive
            </Button>
            <Button size="icon" aria-label="Delete">
              <Delete16Regular aria-hidden="true" />
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary">Small</Button>
            <Button size="sm">Small</Button>
            <Button variant="primary" disabled>Disabled</Button>
            <Button disabled>Disabled</Button>
          </div>
        </LayoutBody>
      </LayoutContent>
    </Layout>
  );
}

// Preview only: both themes at once.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="grid h-dvh grid-rows-2">
      <div className="min-h-0">
        <Example name="Light" />
      </div>
      <div className="dark min-h-0">
        <Example name="Dark" />
      </div>
    </div>
  </StrictMode>,
);
