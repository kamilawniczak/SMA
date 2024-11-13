import React, { useState, useEffect } from "react";
import { Sun, Moon, Laptop } from "lucide-react";
import { Button } from "@/Components/ui/button";

const themes = ["light", "dark", "system"] as const;
type Theme = (typeof themes)[number];

const applyTheme = (currentTheme: Theme) => {
    const rootClasses = document.documentElement.classList;

    if (currentTheme === "light") {
        rootClasses.add("light");
        rootClasses.remove("dark");
    } else if (currentTheme === "dark") {
        rootClasses.add("dark");
        rootClasses.remove("light");
    } else {
        const isSystemDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;
        if (isSystemDark) {
            rootClasses.add("dark");
            rootClasses.remove("light");
        } else {
            rootClasses.add("light");
            rootClasses.remove("dark");
        }
    }
};
export default function SwitchButton() {
    const [theme, setTheme] = useState<Theme>("light");

    const toggleTheme = () => {
        const currentIndex = themes.indexOf(theme);
        const nextIndex = (currentIndex + 1) % themes.length;
        const nextTheme = themes[nextIndex];
        setTheme(nextTheme);
    };

    useEffect(() => {
        applyTheme(theme);
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

        const handleSystemThemeChange = (e: MediaQueryListEvent) => {
            if (theme === "system") {
                applyTheme("system");
            }
        };
        mediaQuery.addEventListener("change", handleSystemThemeChange);

        return () => {
            mediaQuery.removeEventListener("change", handleSystemThemeChange);
        };
    }, [theme]);

    return (
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === "light" && <Sun className="w-5 h-5" />}
            {theme === "dark" && <Moon className="w-5 h-5" />}
            {theme === "system" && <Laptop className="w-5 h-5" />}
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}
