
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "motion/react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggleTheme() {
    const currentTheme =
      resolvedTheme ??
      document.documentElement.getAttribute("data-theme");

    setTheme(currentTheme === "dark" ? "light" : "dark");
  }

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      aria-label="Alternar tema claro e escuro"
      title="Alternar tema"
      className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-hover"
    >
      <Sun
        size={19}
        strokeWidth={1.8}
        aria-hidden="true"
        className="taskflow-sun"
      />

      <Moon
        size={19}
        strokeWidth={1.8}
        aria-hidden="true"
        className="taskflow-moon"
      />
    </motion.button>
  );
}
