import { Button } from "@/Components/ui/button";
import { cn } from "@/lib/utils";
import { Laptop, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const themes = ["light", "dark", "system"] as const;
type Theme = (typeof themes)[number];
const themeStorageKey = "vite-ui-theme";

const applyTheme = (themeToApply: Theme) => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");

    let effectiveTheme = themeToApply;
    if (themeToApply === "system") {
        effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    root.classList.add(effectiveTheme);
};

export default function SwitchButton() {
    const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(themeStorageKey) as Theme) || "system");

    useEffect(() => {
        localStorage.setItem(themeStorageKey, theme);
        applyTheme(theme);

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

        const handleSystemThemeChange = () => {
            if (localStorage.getItem(themeStorageKey) === "system") {
                applyTheme("system");
            }
        };

        mediaQuery.addEventListener("change", handleSystemThemeChange);

        return () => {
            mediaQuery.removeEventListener("change", handleSystemThemeChange);
        };
    }, [theme]);

    const toggleTheme = () => {
        const currentIndex = themes.indexOf(theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        setTheme(nextTheme);
    };

    return (
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            <Sun className={cn("h-5 w-5", theme !== "light" && "hidden")} />
            <Moon className={cn("h-5 w-5", theme !== "dark" && "hidden")} />
            <Laptop className={cn("h-5 w-5", theme !== "system" && "hidden")} />
        </Button>
    );
}
