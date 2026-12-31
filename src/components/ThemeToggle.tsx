'use client';

import { MoonIcon, SunIcon } from './Icons';

const THEME_STORAGE_KEY = 'kl_study_hub_theme';

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.classList.toggle('dark');
    const next = isDark ? 'dark' : 'light';
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in private browsing or restricted WebViews.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
      title="Toggle light / dark mode"
      className="theme-toggle inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
    >
      <MoonIcon className="theme-icon-moon h-4 w-4" />
      <SunIcon className="theme-icon-sun h-4 w-4" />
    </button>
  );
}
