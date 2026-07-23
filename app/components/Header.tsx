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

  const themeIcon = () => {
    if (themePreference === 'dark') {
      // Moon icon
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      );
    }
    if (themePreference === 'light') {
      // Sun icon
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      );
    }
    // System icon (monitor)
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    );
  };

  const themeLabel =
    themePreference === 'dark' ? 'Dark mode' : themePreference === 'light' ? 'Light mode' : 'System theme';

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border-default bg-bg-primary dark:border-dark-border-default dark:bg-dark-bg-primary">
      <h1 className="text-base sm:text-lg font-semibold text-text-primary dark:text-dark-text-primary truncate">
        Profanity Bot
      </h1>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onCycleTheme}
          className="p-2 rounded border border-border-default text-text-secondary hover:bg-bg-secondary focus-visible:ring-2 focus-visible:ring-accent dark:border-dark-border-default dark:text-dark-text-secondary dark:hover:bg-dark-bg-secondary transition-colors"
          aria-label={themeLabel}
          title={themeLabel}
        >
          {themeIcon()}
        </button>
        <button
          onClick={onNewChat}
          className="px-2 sm:px-3 py-1.5 text-sm rounded border border-border-default text-text-secondary hover:bg-bg-secondary focus-visible:ring-2 focus-visible:ring-accent dark:border-dark-border-default dark:text-dark-text-secondary dark:hover:bg-dark-bg-secondary transition-colors"
          aria-label={strings.newChat}
        >
          {strings.newChat}
        </button>
        <button
          onClick={onToggleLocale}
          className="px-2 sm:px-3 py-1.5 text-sm rounded border border-border-default text-text-secondary hover:bg-bg-secondary focus-visible:ring-2 focus-visible:ring-accent dark:border-dark-border-default dark:text-dark-text-secondary dark:hover:bg-dark-bg-secondary transition-colors"
          aria-label={locale === 'ko' ? 'Switch to English' : '한국어로 전환'}
        >
          {locale === 'ko' ? 'EN' : '한국어'}
        </button>
      </div>
    </header>
  );
}
