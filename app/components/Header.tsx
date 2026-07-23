'use client';

import type { Locale } from '../types';
import { getStrings } from '../lib/i18n';

interface HeaderProps {
  onNewChat: () => void;
  locale: Locale;
  onToggleLocale: () => void;
}

export default function Header({ onNewChat, locale, onToggleLocale }: HeaderProps) {
  const strings = getStrings(locale);

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border-default bg-bg-primary dark:border-dark-border-default dark:bg-dark-bg-primary">
      <h1 className="text-base sm:text-lg font-semibold text-text-primary dark:text-dark-text-primary truncate">
        Profanity Bot
      </h1>
      <div className="flex items-center gap-2 shrink-0">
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
