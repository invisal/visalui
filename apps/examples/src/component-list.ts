export type ComponentInfo = { id: string; name: string; description: string };

const info = (id: string, name: string, description: string): ComponentInfo => ({
  id,
  name,
  description,
});

/** Every component with a page. The id is its URL, and its folder in docs/. Sorted by name. */
export const components = [
  info("button", "Button", "Does something when pressed. Give a page or dialog one primary button."),
  info("input", "Input", "Takes text: Input for one line, Textarea for more, and SearchInput to search."),
  info("select", "Select", "Chooses one value from a list. With about five or fewer, Radio shows them all."),
  info("card", "Card", "A frame that sets something apart from the page. What goes in it is up to you."),
  info("checkbox", "Checkbox", "Agrees to something, or picks any number of things. It counts once the form is saved."),
  info("prose", "Prose", "Text to read, such as an article. It styles the plain tags inside it."),
  info("radio", "Radio", "Picks one of a few, all in view. With more than about five, use Select."),
  info("switch", "Switch", "Turns something on or off at once. If it waits for a Save button, use Checkbox."),
  info("slider", "Slider", "Picks a number where being close is enough. For an exact one, use Input."),
  info("field", "Field", "Puts a label, help and errors around one control, and links them for screen readers."),
  info("form", "Form", "Collects fields and runs an action with them. It shows what went wrong by itself."),
  info("menu", "Menu", "A list of actions behind a button. To choose a value, use Select."),
  info("popover", "Popover", "A small panel beside its button, for a few controls. The page stays usable."),
  info("dialog", "Dialog", "Stops everything else until it is answered, so keep it for short forms."),
  info("confirm", "confirm", "Asks a yes or no question from any event handler."),
  info("toast", "toast", "Says what just happened, from anywhere."),
  info("tabs", "Tabs", "Switches between views or open documents in the same place."),
  info("breadcrumb", "Breadcrumb", "Where you are, and the way back up. The last item is the current page."),
  info("table", "Table", "Rows and columns: a list to read, or a grid for raw data."),
  info("context-menu", "ContextMenu", "A menu that opens where something is right-clicked. Keep its actions reachable another way too."),
  info("control-group", "ControlGroup", "Joins controls into one: a row of buttons, or an Input or Select with its button."),
  info("data-grid", "DataGrid", "A large table of raw data to select, copy and edit. Only the cells in view are rendered."),
  info("dot-chart", "DotChart", "One measure over time, as columns of dots. It can be split into two parts."),
  info("layout", "Layout", "The frame of an app: a sidebar, and content with a header, a body and a footer. For pages to read, use DocLayout."),
  info("doc-layout", "DocLayout", "The frame of pages to read: a header with its navigation, a sidebar of pages, the content and a footer."),
  info("sidebar", "Sidebar", "The app’s navigation. It collapses, and is a drawer on small screens."),
  info("split-view", "SplitView", "A list and what is opened from it, side by side. Small screens show one at a time."),
  info("theme-switcher", "ThemeSwitcher", "Switches light and dark, and remembers the choice."),
].sort((a, b) => a.name.localeCompare(b.name));
