import { setTheme, ThemeSwitcher, useTheme } from "@visaldb/design";

<ThemeSwitcher className="ml-auto" />;

// For a settings page with all three choices.
const theme = useTheme(); // "light", "dark" or "system"
setTheme("system");
