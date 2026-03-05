"use client";

import { motion } from "framer-motion";
import { useTheme } from "@/components/theme/ThemeProvider";

export function ThemeToggle(): React.ReactElement {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className="relative inline-flex rounded-full border border-border bg-background p-1 shadow-sm"
      role="group"
      aria-label="Theme"
    >
      <motion.div
        className="absolute inset-y-1 left-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-full bg-foreground"
        layout
        animate={{ x: isDark ? "100%" : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        aria-hidden
      />
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
        aria-label="Light mode"
        className="relative z-10 w-16 rounded-full py-1.5 text-sm font-medium text-foreground transition-colors hover:text-foreground/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[active=true]:text-background"
        data-active={!isDark ? "true" : undefined}
      >
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
        aria-label="Dark mode"
        className="relative z-10 w-16 rounded-full py-1.5 text-sm font-medium text-foreground transition-colors hover:text-foreground/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[active=true]:text-background"
        data-active={isDark ? "true" : undefined}
      >
        Dark
      </button>
    </div>
  );
}
