import { MailInbox20Filled, MailInbox20Regular } from "@fluentui/react-icons";
import {
  Sidebar,
  SidebarItem,
  SidebarScroll,
  SidebarSeparator,
  SidebarSkeleton,
  SidebarTrigger,
} from "@visaldb/design";

<Sidebar
  collapse="icons" // what stays when collapsed. "hidden" leaves nothing
  level={0} // 1 for a menu opened from this one, which then slides in
>
  <SidebarItem
    href="/inbox" // with a router: render={<Link to="/inbox" />}
    icon={<MailInbox20Regular />}
    activeIcon={<MailInbox20Filled />}
    label="Inbox"
    trailing="2"
    active
  />
  <SidebarSeparator />
  {/* A long group that scrolls by itself. */}
  <SidebarScroll>
    {/* While its items load. */}
    <SidebarSkeleton rows={6} />
  </SidebarScroll>
</Sidebar>;

// Anywhere inside Layout, to collapse it.
<SidebarTrigger />;
