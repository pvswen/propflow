"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const storageKey = "propflow-theme";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";

  const stored = window.localStorage.getItem(storageKey);
  if (stored === "light" || stored === "dark") return stored;

  return "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function handleToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    applyTheme(nextTheme);
    window.localStorage.setItem(storageKey, nextTheme);
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="theme-toggle"
      data-state={theme}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      title={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      suppressHydrationWarning
    >
      <span className="theme-toggle__thumb" aria-hidden="true" />
      <span className="theme-toggle__icon theme-toggle__icon--sun" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v1.5" />
          <path d="M12 19.5V21" />
          <path d="M4.5 12H3" />
          <path d="M21 12h-1.5" />
          <path d="m5.64 5.64 1.06 1.06" />
          <path d="m17.3 17.3 1.06 1.06" />
          <path d="m18.36 5.64-1.06 1.06" />
          <path d="m6.7 17.3-1.06 1.06" />
        </svg>
      </span>
      <span className="theme-toggle__icon theme-toggle__icon--moon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.2 14.4A7.7 7.7 0 0 1 9.6 3.8a8.2 8.2 0 1 0 10.6 10.6Z" />
          <path d="M18.2 4.8h.01" />
          <path d="M21 8h.01" />
        </svg>
      </span>
    </button>
  );
}
