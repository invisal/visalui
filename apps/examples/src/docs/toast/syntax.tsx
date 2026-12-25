import { toast } from "@visaldb/design";

// From anywhere, with nothing to set up first. It returns a function that closes it.
const close = toast("Moved to Archive", {
  action: "Undo",
  onAction: () => {},
  timeout: 8000, // in milliseconds. 0 stays until closed
});

// Takes the same options, and stays until closed.
toast.error("Could not reach the server.");
