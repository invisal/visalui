import {
  Add16Regular,
  Airplane20Regular,
  Archive16Regular,
  Archive20Regular,
  ArrowReply16Regular,
  Delete16Regular,
  Delete20Regular,
  Drafts20Regular,
  MailInbox20Filled,
  MailInbox20Regular,
  People20Regular,
  Receipt20Regular,
  Send20Regular,
} from "@fluentui/react-icons";
import { StrictMode, useState } from "react";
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
import { SplitView, SplitViewPane } from "./components/split-view";
import "./theme.css";

const emails = [
  {
    from: "Mira Sandoval",
    time: "09:42",
    subject: "Contract changes for January",
    unread: true,
    body: [
      "I read the draft last night. There are two edits on page 4: the notice period should be 60 days, and the renewal date is missing.",
      "Once those are in, it can go out. Could you send me the final copy before Monday?",
    ],
  },
  {
    from: "Build server",
    time: "08:15",
    subject: "Nightly build failed",
    unread: true,
    body: ["3 of 412 tests failed on main. The last passing build was yesterday."],
  },
  {
    from: "Jonas Weil",
    time: "07:50",
    subject: "Photos from the site visit",
    unread: false,
    body: ["Here are the photos from Tuesday. I left out the blurry ones."],
  },
  {
    from: "Priya Nair",
    time: "Yesterday",
    subject: "Budget, second pass",
    unread: false,
    body: ["Travel is down and hosting is up a little. The total is about the same."],
  },
  {
    from: "Harbor Print Co.",
    time: "Yesterday",
    subject: "Your proof is ready",
    unread: false,
    body: ["Please check the trim marks before you approve it."],
  },
  {
    from: "Tomas Beck",
    time: "Wed",
    subject: "Moving our Tuesday call",
    unread: false,
    body: ["Something came up in the morning. Would 15:00 work instead?"],
  },
];

function MailSidebar() {
  return (
    <Sidebar>
      <nav aria-label="Mailboxes" className="flex flex-col gap-0.5">
        <SidebarItem
          href="#"
          icon={<MailInbox20Regular />}
          activeIcon={<MailInbox20Filled />}
          label="Inbox"
          trailing="2"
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
  );
}

function MailExample() {
  const [selected, setSelected] = useState(0);
  const email = emails[selected];
  return (
    <Layout>
      <MailSidebar />
      <LayoutContent>
        <SplitView>
          <SplitViewPane aria-label="Emails" className="w-80 flex-none">
            <LayoutHeader>
              <SidebarTrigger />
              <h1 className="font-medium">Inbox</h1>
              <Button variant="primary" className="ml-auto">
                <Add16Regular />
                New
              </Button>
            </LayoutHeader>
            <LayoutBody>
              <ul>
                {emails.map((item, index) => (
                  <li key={item.subject} className="border-b border-line">
                    <button
                      type="button"
                      aria-current={index === selected || undefined}
                      onClick={() => setSelected(index)}
                      className="block w-full px-4 py-2.5 text-left hover:bg-text/4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-[current=true]:bg-selected"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`truncate ${item.unread ? "font-semibold" : ""}`}
                        >
                          {item.from}
                        </span>
                        {item.unread && (
                          <span
                            role="img"
                            aria-label="Unread"
                            className="size-2 shrink-0 rounded-full bg-accent"
                          />
                        )}
                        <span className="ml-auto shrink-0 text-xs text-text-muted tabular-nums">
                          {item.time}
                        </span>
                      </span>
                      <span className="block truncate">{item.subject}</span>
                      <span className="block truncate text-text-muted">
                        {item.body[0]}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </LayoutBody>
          </SplitViewPane>
          <SplitViewPane aria-label="Open email">
            <LayoutHeader>
              <Button>
                <ArrowReply16Regular />
                Reply
              </Button>
              <Button variant="ghost" size="icon" aria-label="Archive" className="ml-auto">
                <Archive16Regular />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Delete">
                <Delete16Regular />
              </Button>
            </LayoutHeader>
            <LayoutBody key={selected} className="p-6">
              <article className="max-w-2xl">
                <h2 className="text-xl font-semibold">{email.subject}</h2>
                <p className="mt-1 text-text-muted">
                  {email.from}, {email.time}
                </p>
                <div className="mt-6 space-y-4 text-base">
                  {email.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            </LayoutBody>
          </SplitViewPane>
        </SplitView>
      </LayoutContent>
    </Layout>
  );
}

// Preview only: both themes at once.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="grid h-dvh grid-rows-2">
      <div className="min-h-0">
        <MailExample />
      </div>
      <div className="dark min-h-0">
        <MailExample />
      </div>
    </div>
  </StrictMode>,
);
