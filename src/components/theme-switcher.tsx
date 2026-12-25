import {
  WeatherMoon20Regular,
  WeatherSunny20Regular,
} from "@fluentui/react-icons";
import { useState, type ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";

/**
 * Switches light and dark, and remembers the choice. The script in index.html
 * applies it before the first paint, and follows the system until one is made.
 */
export function ThemeSwitcher({
  className,
}: Pick<ComponentProps<typeof Button>, "className">) {
  const root = document.documentElement;
  const [dark, setDark] = useState(() => root.classList.contains("dark"));
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      className={twMerge("[&>svg]:size-5", className)}
      onClick={() => {
        root.classList.toggle("dark", !dark);
        localStorage.setItem("theme", dark ? "light" : "dark");
        setDark(!dark);
      }}
    >
      {dark ? <WeatherSunny20Regular /> : <WeatherMoon20Regular />}
    </Button>
  );
}
