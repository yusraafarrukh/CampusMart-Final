"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "system" | "dark";

const STORAGE_KEY = "cm-theme";
const ORDER: ThemeMode[] = ["light", "system", "dark"];

function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

function applyMode(mode: ThemeMode) {
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.setAttribute("data-mode", mode);
  root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved;
}

/**
 * Light / System / Dark selector shown in the shared site header.
 * Persists to localStorage, applies before hydration via ThemeInitScript,
 * and re-resolves "system" live when the OS theme changes.
 */
export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const initial: ThemeMode =
      stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    setMode(initial);
    applyMode(initial);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function onSystemChange() {
      const current = (document.documentElement.getAttribute("data-mode") ??
        "system") as ThemeMode;
      if (current === "system") applyMode("system");
    }
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      const next: ThemeMode =
        event.newValue === "light" || event.newValue === "dark" || event.newValue === "system"
          ? event.newValue
          : "system";
      setMode(next);
      applyMode(next);
    }

    media.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [ready]);

  function selectMode(next: ThemeMode) {
    setMode(next);
    applyMode(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); selection still applies live.
    }
  }

  function cycleMode() {
    const nextIndex = (ORDER.indexOf(mode) + 1) % ORDER.length;
    selectMode(ORDER[nextIndex]);
  }

  const options: Array<{ value: ThemeMode; label: string; icon: React.ReactNode }> = [
    { value: "light", label: "Light theme", icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
    { value: "system", label: "System theme", icon: <Monitor className="h-4 w-4" aria-hidden="true" /> },
    { value: "dark", label: "Dark theme", icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="flex shrink-0 items-center gap-1 rounded-control border border-subtle bg-surface-muted p-1 shadow-card"
    >
      {/* Compact cycling control on small screens */}
      <button
        type="button"
        onClick={cycleMode}
        aria-label={`Color theme: ${mode}. Activate to cycle light, system, dark.`}
        title={`Theme: ${mode}`}
        className="cm-tap flex items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer sm:hidden"
      >
        {mode === "dark" ? (
          <Moon className="h-4 w-4" aria-hidden="true" />
        ) : mode === "light" ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Monitor className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Segmented control on tablet/desktop */}
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => selectMode(option.value)}
          aria-pressed={mode === option.value}
          title={option.label}
          className={`cm-tap hidden items-center justify-center rounded-control px-2 transition-colors cursor-pointer sm:flex ${
            mode === option.value
              ? "bg-surface text-ink shadow-card"
              : "text-ink-subtle hover:bg-surface hover:text-ink"
          }`}
        >
          {option.icon}
          <span className="sr-only">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
