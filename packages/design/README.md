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

Icons come from `@fluentui/react-icons`: 20px in navigation, 16px in buttons.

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

For a yes or no question, `confirm` works from any event handler:

```tsx
if (await confirm({ title: "Delete blog?", action: "Delete", danger: true })) remove();
```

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
