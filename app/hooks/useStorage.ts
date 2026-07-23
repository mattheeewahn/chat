'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { ChatSession } from '../types';
import {
  saveSession as storageSave,
  loadSession as storageLoad,
  clearSession as storageClear,
  createSession,
} from '../lib/storage';

/**
 * localStorage 동기화 훅.
 * 세션 변경 시 자동으로 저장하고, 초기 로드를 수행한다.
 */
export function useStorage() {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const isInitialMount = useRef(true);

  // 초기 로드: localStorage에서 세션을 복원
  useEffect(() => {
    const loaded = storageLoad();
    if (loaded) {
      setSession(loaded);
    } else {
      setSession(createSession());
    }
    setIsLoaded(true);
  }, []);

  // 세션 변경 시 자동 저장 (초기 마운트 제외)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (session && isLoaded) {
      storageSave(session);
    }
  }, [session, isLoaded]);

  const saveCurrentSession = useCallback(() => {
    if (session) {
      storageSave(session);
    }
  }, [session]);

  const loadStoredSession = useCallback((): ChatSession | null => {
    return storageLoad();
  }, []);

  const clearStoredSession = useCallback(() => {
    storageClear();
  }, []);

  const createNewSession = useCallback(() => {
    const newSession = createSession();
    storageClear();
    setSession(newSession);
    storageSave(newSession);
    return newSession;
  }, []);

  const updateSession = useCallback((updater: (prev: ChatSession) => ChatSession) => {
    setSession((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
  }, []);

  return {
    session,
    isLoaded,
    saveSession: saveCurrentSession,
    loadSession: loadStoredSession,
    clearSession: clearStoredSession,
    createNewSession,
    updateSession,
  };
}
