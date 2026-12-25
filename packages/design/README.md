# @visaldb/design

React components and a Tailwind CSS theme for calm, dense apps. Light and dark.

Needs React 19 and Tailwind CSS 4.

## Install

```sh
pnpm add @visaldb/design
```

In your main CSS file:

```css
@import "tailwindcss";
@import "@visaldb/design/theme.css";
```

Then use the components:

```tsx
import {
  Layout,
  LayoutBody,
  LayoutContent,
  LayoutHeader,
  Sidebar,
  SidebarItem,
  SidebarTrigger,
} from "@visaldb/design";

<div className="h-dvh">
  <Layout>
    <Sidebar>
      <SidebarItem href="/" icon={<HomeIcon />} label="Home" active />
    </Sidebar>
    <LayoutContent>
      <LayoutHeader>
        <SidebarTrigger />
        <h1 className="font-medium">Home</h1>
      </LayoutHeader>
      <LayoutBody className="p-6">Hello</LayoutBody>
    </LayoutContent>
  </Layout>
</div>;
```

With a router, give links its own link component, so the page does not reload:

```tsx
<SidebarItem render={<Link to="/sent" />} icon={<SendIcon />} label="Sent" />
```

Icons come from `@fluentui/react-icons`: 20px in navigation, 16px in buttons.

## Pull to refresh

Only `LayoutBody` scrolls, so on a phone the browser's own pull to refresh may not
work. Give it `onRefresh` to have one that does not reload the page:

```tsx
<LayoutBody onRefresh={async () => { await loadEmails(); }}>…</LayoutBody>
```

Return a message to say what went wrong. If it throws, a toast says "Something went
wrong. Try again." and the error goes to the console.

## Dialogs

```tsx
<Dialog.Root
  onAction={async (data) => {
    if (!data.get("name")) return "Enter a name."; // stays open and shows it
    await create(data.get("name")); // closes when done
  }}
>
  <Dialog.Trigger variant="primary">New database</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Title>New database</Dialog.Title>
    <Dialog.Body>
      <Input name="name" aria-label="Name" />
    </Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close>Cancel</Dialog.Close>
      <Dialog.Submit>Create</Dialog.Submit>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
```

If `onAction` throws, the form says "Something went wrong. Try again." and the
error goes to the console. Return a message to say something better.

For several forms in one dialog, leave `onAction` off `Dialog.Root` and put a
`Form.Root` for each in the body.

For a yes or no question, `confirm` works from any event handler:

```tsx
if (await confirm({ title: "Delete blog?", action: "Delete", danger: true })) remove();
```

## Toasts

`toast` also works from anywhere, with nothing to set up first:

```tsx
toast("Moved to Archive", { action: "Undo", onAction: () => moveBack() });
save().catch((error) => toast.error(error.message)); // stays until closed
```

## Charts

`DotChart` shows one measure over time. To split it into two parts, give each point
`values` and name them with `series`, from the bottom:

```tsx
const series = ["This server", "Other programs"] as const;

<DotChartKey series={series} />
<DotChart
  label="CPU"
  series={series}
  points={samples.map(({ time, own, other }) => ({ time, values: [own, other] }))}
  max={100}
  formatValue={(value) => `${Math.round(value)}%`}
  formatTime={(time) => clock.format(time)}
  className="h-48"
/>
```

Only the first part has a color, so put what the chart is about there.

## Dark mode

The theme is dark when `<html>` has the `dark` class. `ThemeSwitcher` changes and
remembers it. Put this in `<head>`, so a dark page never flashes white:

```html
<script>
  const theme =
    localStorage.getItem("theme") ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.classList.toggle("dark", theme === "dark");
</script>
```

If your Content-Security-Policy blocks inline scripts, put the same code in a file
that is served as it is, such as `public/theme.js`, and load it in `<head>` with
`<script src="/theme.js"></script>`. Without `defer` or `type="module"`, which
would run it too late.

For a settings page, `useTheme()` and `setTheme("light" | "dark" | "system")` give
all three choices.
