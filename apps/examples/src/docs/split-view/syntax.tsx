import { SplitView, SplitViewBack, SplitViewPane } from "@visaldb/design";

<SplitView
  showing="list" // or "detail": which one a small screen shows
>
  <SplitViewPane
    aria-label="List"
    resizable
    defaultWidth={320}
    minWidth={240}
    maxWidth={640}
    saveAs="mail" // remembers the width in this browser
  />
  <SplitViewPane aria-label="Detail">
    {/* Only on small screens. */}
    <SplitViewBack onClick={() => {}} />
  </SplitViewPane>
</SplitView>;
