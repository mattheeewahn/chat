'use client';

import { useState, useEffect, useCallback } from 'react';

type ThemePreference = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'profanity-chat-theme';

/**
 * 테마 상태를 관리하는 훅.
 * system → dark → light → system 순으로 순환.
 * <html> 요소에 'dark' 클래스를 추가/제거하여 다크모드를 제어한다.
 */
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>('system');

  // 초기 로드: localStorage에서 테마 설정 복원
  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemePreference | null;
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      setPreference(stored);
    }
  }, []);

  // preference 또는 시스템 설정 변경 시 dark 클래스 적용
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;
      if (preference === 'dark') {
        root.classList.add('dark');
      } else if (preference === 'light') {
        root.classList.remove('dark');
      } else {
        // system: 시스템 설정에 따라 결정
        const isDarkSystem = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (isDarkSystem) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };

    applyTheme();

    // system 모드일 때 시스템 설정 변경 감지
    if (preference === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme();
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, [preference]);

  /**
   * 테마 순환: system → dark → light → system
   */
  const cycleTheme = useCallback(() => {
    setPreference((prev) => {
      let next: ThemePreference;
      if (prev === 'system') next = 'dark';
      else if (prev === 'dark') next = 'light';
      else next = 'system';

      localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  return {
    preference,
    cycleTheme,
  };
}
