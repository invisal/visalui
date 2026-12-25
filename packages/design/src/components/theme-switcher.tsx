import {
  WeatherMoon20Regular,
  WeatherSunny20Regular,
} from "@fluentui/react-icons";
import { useSyncExternalStore, type ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

/** Also notices when something else changes the theme, such as a second switcher. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/**
 * Switches light and dark, and remembers the choice. The script in the
 * README applies it before the first paint, and follows the system until then.
 */
export function ThemeSwitcher({
  className,
}: Pick<ComponentProps<typeof Button>, "className">) {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      className={twMerge("[&>svg]:size-5", className)}
      onClick={() => {
        document.documentElement.classList.toggle("dark", !dark);
        localStorage.setItem("theme", dark ? "light" : "dark");
      }}
    >
      {dark ? <WeatherSunny20Regular /> : <WeatherMoon20Regular />}
    </Button>
  );
}
