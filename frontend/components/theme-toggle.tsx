"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import styles from "./theme-toggle.module.css";

export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggleTheme() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    root.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Theme still applies for this session if storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      className={styles.button + (className ? " " + className : "")}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      onClick={toggleTheme}
    >
      <Moon className={styles.moon} size={18} aria-hidden="true" />
      <Sun className={styles.sun} size={18} aria-hidden="true" />
    </button>
  );
}
