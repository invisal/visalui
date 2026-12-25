import { confirm } from "@visaldb/design";

// true or false, from any event handler.
const sure = await confirm({
  title: "Delete blog?",
  description: "You can’t undo this.",
  action: "Delete", // say what it does, and not "OK"
  cancel: "Cancel",
  danger: true, // for actions that delete something
});
