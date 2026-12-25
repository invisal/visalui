import {
  Button,
  LayoutBody,
  LayoutHeader,
  SplitView,
  SplitViewBack,
  SplitViewPane,
} from "@visaldb/design";
import { useState } from "react";

export default function Example() {
  const [showing, setShowing] = useState<"list" | "detail">("list");
  return (
    <SplitView showing={showing} className="h-56">
      <SplitViewPane aria-label="List" resizable defaultWidth={200} minWidth={120}>
        <LayoutHeader>Emails</LayoutHeader>
        <LayoutBody className="p-4">
          <Button onClick={() => setShowing("detail")}>Open</Button>
        </LayoutBody>
      </SplitViewPane>
      <SplitViewPane aria-label="Detail">
        <LayoutHeader>
          <SplitViewBack onClick={() => setShowing("list")} />
          Contract changes
        </LayoutHeader>
        <LayoutBody className="p-4">There are two edits on page 4.</LayoutBody>
      </SplitViewPane>
    </SplitView>
  );
}
