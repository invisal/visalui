import {
  WeatherMoon20Regular,
  WeatherSunny20Regular,
} from "@fluentui/react-icons";
import { useSyncExternalStore, type ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

export type Theme = "light" | "dark" | "system";

const systemDark = () => matchMedia("(prefers-color-scheme: dark)");

/** What was chosen. "system" until then. */
function getTheme(): Theme {
  const saved = localStorage.getItem("theme");
  return saved === "light" || saved === "dark" ? saved : "system";
}

function apply() {
  const theme = getTheme();
  const dark = theme === "system" ? systemDark().matches : theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
}

const listeners = new Set<() => void>();

/** Remembers the choice in this browser. "system" follows the device again. */
export function setTheme(theme: Theme) {
  if (theme === "system") localStorage.removeItem("theme");
  else localStorage.setItem("theme", theme);
  apply();
  listeners.forEach((listener) => listener());
}

/** Also notices other tabs, the device, and anything else that sets the class. */
function subscribe(onChange: () => void) {
  const update = () => {
    apply();
    onChange();
  };
  const system = systemDark();
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  system.addEventListener("change", update);
  addEventListener("storage", update);
  listeners.add(onChange);
  return () => {
    observer.disconnect();
    system.removeEventListener("change", update);
    removeEventListener("storage", update);
    listeners.delete(onChange);
  };
}

/** For a settings page with all three choices. Change it with setTheme. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "system");
}

/**
 * Switches light and dark. Going back to what the device uses also follows the
 * device again. The script in the README applies it before the first paint.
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
        const same = systemDark().matches === !dark;
        setTheme(same ? "system" : dark ? "light" : "dark");
      }}
    >
      {dark ? <WeatherSunny20Regular /> : <WeatherMoon20Regular />}
    </Button>
  );
}
