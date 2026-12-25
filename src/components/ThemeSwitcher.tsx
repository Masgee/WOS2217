"use client";

import { useEffect, useState } from "react";

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<"dark" | "clean">("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("s2217_theme");
      if (saved === "clean") {
        setTheme("clean");
        document.documentElement.dataset.theme = "clean";
      }
    } catch {
      // ignore
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "clean" : "dark";
    setTheme(next);
    if (next === "clean") {
      document.documentElement.dataset.theme = "clean";
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem("s2217_theme", next);
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      title={theme === "dark" ? "Switch to Clean Light theme" : "Switch to Dark Ice theme"}
      aria-label={theme === "dark" ? "Switch to Clean Light theme" : "Switch to Dark Ice theme"}
    >
      <span className="theme-toggle__dot" aria-hidden="true" />
      <span>{theme === "clean" ? "Clean" : "Dark"}</span>
    </button>
  );
}
