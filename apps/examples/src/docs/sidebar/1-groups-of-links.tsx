import { MailInbox20Filled, MailInbox20Regular, Receipt20Regular, Send20Regular } from "@fluentui/react-icons";
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  Sidebar,
  SidebarItem,
  SidebarSeparator,
  SidebarTrigger,
} from "@visaldb/design";

export default function Example() {
  return (
    <div className="h-80">
      <Layout>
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
            <SidebarItem href="#" icon={<Send20Regular />} label="Sent" />
          </nav>
          <SidebarSeparator />
          <nav aria-label="Labels" className="flex flex-col gap-0.5">
            <SidebarItem href="#" icon={<Receipt20Regular />} label="Invoices" />
          </nav>
        </Sidebar>
        <LayoutContent>
          <LayoutHeader>
            <SidebarTrigger />
            Inbox
          </LayoutHeader>
        </LayoutContent>
      </Layout>
    </div>
  );
}
