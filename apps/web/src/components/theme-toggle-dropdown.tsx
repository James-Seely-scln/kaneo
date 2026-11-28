import { MoonIcon, SunIcon } from "@blueprintjs/icons/next";
import { Button, Tooltip } from "@blueprintjs/core";
import { useUserPreferencesStore } from "@/store/user-preferences";

export function ThemeToggleDropdown() {
  const { theme, setTheme } = useUserPreferencesStore();
  const isLight = theme === "light";

  return (
    <Tooltip content={isLight ? "Switch to dark theme" : "Switch to light theme"}>
      <Button
        aria-label="Toggle theme"
        icon={isLight ? <SunIcon size={14} /> : <MoonIcon size={14} />}
        variant="minimal"
        onClick={() => setTheme(isLight ? "dark" : "light")}
      />
    </Tooltip>
  );
}