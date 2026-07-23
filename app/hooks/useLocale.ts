'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Locale } from '../types';
import { detectLocale, getStrings } from '../lib/i18n';
import type { I18nStrings } from '../types';

const LOCALE_STORAGE_KEY = 'profanity-chat-locale';

/**
 * 로케일 상태를 관리하고 localStorage에 연동하는 훅.
 * 초기값은 localStorage → 브라우저 언어 감지 순으로 결정.
 */
export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>('en');
  const [strings, setStrings] = useState<I18nStrings>(getStrings('en'));

  useEffect(() => {
    // localStorage에서 저장된 로케일 확인
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'ko' || stored === 'en') {
      setLocaleState(stored);
      setStrings(getStrings(stored));
    } else {
      // 브라우저 언어 감지
      const detected = detectLocale(navigator.language);
      setLocaleState(detected);
      setStrings(getStrings(detected));
      localStorage.setItem(LOCALE_STORAGE_KEY, detected);
    }
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    setStrings(getStrings(newLocale));
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  }, []);

  const toggleLocale = useCallback(() => {
    const newLocale: Locale = locale === 'ko' ? 'en' : 'ko';
    setLocale(newLocale);
  }, [locale, setLocale]);

  return {
    locale,
    strings,
    setLocale,
    toggleLocale,
  };
}
