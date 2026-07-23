import type { ChatSession, Message } from '../types';

const SESSION_STORAGE_KEY = 'profanity-chat-session';

/**
 * 고유 ID를 생성한다 (crypto.randomUUID fallback 포함).
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * ChatSession을 localStorage에 직렬화하여 저장한다.
 * 용량 초과 시 가장 오래된 메시지를 삭제하고 재시도한다.
 */
export function saveSession(session: ChatSession): void {
  try {
    const serialized = JSON.stringify(session);
    localStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch (error: unknown) {
    if (isQuotaExceededError(error)) {
      const trimmed = trimOldestMessages(session);
      try {
        const serialized = JSON.stringify(trimmed);
        localStorage.setItem(SESSION_STORAGE_KEY, serialized);
      } catch {
        // 여전히 실패하면 조용히 무시
      }
    }
  }
}

/**
 * localStorage에서 ChatSession을 역직렬화하여 로드한다.
 * 데이터가 없거나 파싱 실패 시 null을 반환한다.
 */
export function loadSession(): ChatSession | null {
  try {
    const serialized = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!serialized) {
      return null;
    }
    const parsed = JSON.parse(serialized) as ChatSession;
    if (!isValidSession(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * localStorage에서 채팅 세션을 삭제한다.
 */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // 조용히 무시
  }
}

/**
 * 새 ChatSession을 생성한다.
 */
export function createSession(): ChatSession {
  const now = Date.now();
  return {
    id: generateId(),
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 메시지 배열을 타임스탬프 오름차순으로 정렬한다.
 */
export function sortMessagesByTimestamp(messages: Message[]): Message[] {
  return [...messages].sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * QuotaExceededError인지 확인한다.
 */
function isQuotaExceededError(error: unknown): boolean {
  if (error instanceof DOMException) {
    return (
      error.code === 22 ||
      error.code === 1014 ||
      error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
    );
  }
  return false;
}

/**
 * 가장 오래된 메시지를 삭제하여 세션을 축소한다.
 * 메시지의 절반을 삭제한다.
 */
function trimOldestMessages(session: ChatSession): ChatSession {
  const half = Math.ceil(session.messages.length / 2);
  return {
    ...session,
    messages: session.messages.slice(half),
    updatedAt: Date.now(),
  };
}

/**
 * ChatSession 객체의 유효성을 검증한다.
 */
function isValidSession(obj: unknown): obj is ChatSession {
  if (!obj || typeof obj !== 'object') return false;
  const session = obj as Record<string, unknown>;
  return (
    typeof session.id === 'string' &&
    Array.isArray(session.messages) &&
    typeof session.createdAt === 'number' &&
    typeof session.updatedAt === 'number'
  );
}
