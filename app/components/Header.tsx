'use client';

import type { Locale } from '../types';
import { getStrings } from '../lib/i18n';

type ThemePreference = 'light' | 'dark' | 'system';

interface HeaderProps {
  onNewChat: () => void;
  locale: Locale;
  onToggleLocale: () => void;
  themePreference: ThemePreference;
  onCycleTheme: () => void;
}

export default function Header({
  onNewChat,
  locale,
  onToggleLocale,
  themePreference,
  onCycleTheme,
}: HeaderProps) {
  const strings = getStrings(locale);

  const themeLabel =
    themePreference === 'dark' ? 'dark' : themePreference === 'light' ? 'light' : 'auto';

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border-default bg-bg-primary dark:border-dark-border-default dark:bg-dark-bg-primary">
      <span className="text-sm text-text-tertiary dark:text-dark-text-tertiary">
        chat
      </span>
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onCycleTheme}
          className="text-xs text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary"
        >
          {themeLabel}
        </button>
        <button
          onClick={onNewChat}
          className="text-xs text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary"
        >
          new
        </button>
        <button
          onClick={onToggleLocale}
          className="text-xs text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary"
        >
          {locale === 'ko' ? 'en' : 'kr'}
        </button>
      </div>
    </header>
  );
}
