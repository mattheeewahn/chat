import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { saveSession, loadSession, clearSession, createSession } from '../../app/lib/storage';
import type { ChatSession, Message } from '../../app/types';

/**
 * Feature: profanity-ai-chatbot, Property 2: 메시지 저장 라운드트립
 *
 * For any valid message array, serializing to localStorage then deserializing
 * should return the exact same messages (order, content, metadata).
 *
 * Validates: Requirements 5.1, 5.2
 */

// In-memory localStorage mock for Node.js test environment
class MockLocalStorage {
  private store: Map<string, string> = new Map();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  get length(): number {
    return this.store.size;
  }

  key(index: number): string | null {
    const keys = Array.from(this.store.keys());
    return keys[index] ?? null;
  }
}

// Arbitrary for generating valid Message objects
const messageArb: fc.Arbitrary<Message> = fc.record({
  id: fc.uuid(),
  role: fc.constantFrom<'user' | 'assistant' | 'system'>('user', 'assistant', 'system'),
  content: fc.string({ minLength: 0, maxLength: 200 }),
  image: fc.option(fc.base64String({ minLength: 4, maxLength: 50 }), { nil: undefined }),
  imageFile: fc.option(fc.base64String({ minLength: 4, maxLength: 50 }), { nil: undefined }),
  timestamp: fc.integer({ min: 0, max: 2000000000000 }),
  locale: fc.option(fc.constantFrom<'ko' | 'en'>('ko', 'en'), { nil: undefined }),
});

// Arbitrary for generating valid ChatSession objects
const chatSessionArb: fc.Arbitrary<ChatSession> = fc.record({
  id: fc.uuid(),
  messages: fc.array(messageArb, { minLength: 0, maxLength: 20 }),
  createdAt: fc.integer({ min: 0, max: 2000000000000 }),
  updatedAt: fc.integer({ min: 0, max: 2000000000000 }),
});

describe('Feature: profanity-ai-chatbot, Property 2: 메시지 저장 라운드트립', () => {
  beforeEach(() => {
    // Set up mock localStorage for each test
    const mockStorage = new MockLocalStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
  });

  it('should preserve all messages after save and load roundtrip', () => {
    fc.assert(
      fc.property(chatSessionArb, (session) => {
        // Clear any previous state
        clearSession();

        // Save the session
        saveSession(session);

        // Load it back
        const loaded = loadSession();

        // Verify it matches the original
        expect(loaded).not.toBeNull();
        expect(loaded!.id).toBe(session.id);
        expect(loaded!.createdAt).toBe(session.createdAt);
        expect(loaded!.updatedAt).toBe(session.updatedAt);
        expect(loaded!.messages).toHaveLength(session.messages.length);

        // Verify each message is identical (order, content, metadata)
        for (let i = 0; i < session.messages.length; i++) {
          const original = session.messages[i];
          const restored = loaded!.messages[i];
          expect(restored.id).toBe(original.id);
          expect(restored.role).toBe(original.role);
          expect(restored.content).toBe(original.content);
          expect(restored.timestamp).toBe(original.timestamp);
          expect(restored.image).toBe(original.image);
          expect(restored.imageFile).toBe(original.imageFile);
          expect(restored.locale).toBe(original.locale);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should return null when no session is stored', () => {
    clearSession();
    const loaded = loadSession();
    expect(loaded).toBeNull();
  });

  it('should clear session correctly', () => {
    fc.assert(
      fc.property(chatSessionArb, (session) => {
        saveSession(session);
        clearSession();
        const loaded = loadSession();
        expect(loaded).toBeNull();
      }),
      { numRuns: 100 }
    );
  });
});
