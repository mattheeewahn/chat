import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { sortMessagesByTimestamp } from '../../app/lib/storage';
import type { Message } from '../../app/types';

/**
 * Feature: profanity-ai-chatbot, Property 7: 메시지 시간순 정렬
 *
 * For any array of messages with timestamps, the display order must always
 * be in ascending timestamp order.
 *
 * Validates: Requirements 1.3
 */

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

describe('Feature: profanity-ai-chatbot, Property 7: 메시지 시간순 정렬', () => {
  it('should always produce messages in ascending timestamp order', () => {
    fc.assert(
      fc.property(fc.array(messageArb, { minLength: 0, maxLength: 50 }), (messages) => {
        const sorted = sortMessagesByTimestamp(messages);

        // Verify ascending timestamp order
        for (let i = 1; i < sorted.length; i++) {
          expect(sorted[i].timestamp).toBeGreaterThanOrEqual(sorted[i - 1].timestamp);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve all messages (no loss or duplication) after sorting', () => {
    fc.assert(
      fc.property(fc.array(messageArb, { minLength: 0, maxLength: 50 }), (messages) => {
        const sorted = sortMessagesByTimestamp(messages);

        // Same length
        expect(sorted).toHaveLength(messages.length);

        // All original messages are present (by id)
        const originalIds = messages.map((m) => m.id).sort();
        const sortedIds = sorted.map((m) => m.id).sort();
        expect(sortedIds).toEqual(originalIds);
      }),
      { numRuns: 100 }
    );
  });

  it('should not mutate the original array', () => {
    fc.assert(
      fc.property(fc.array(messageArb, { minLength: 1, maxLength: 20 }), (messages) => {
        const original = [...messages];
        sortMessagesByTimestamp(messages);

        // Original array should remain unchanged
        expect(messages).toEqual(original);
      }),
      { numRuns: 100 }
    );
  });
});
