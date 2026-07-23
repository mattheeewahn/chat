import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { buildOllamaMessages } from '../../app/lib/messageBuilder';
import { getSystemPrompt } from '../../app/lib/systemPrompt';
import type { OllamaMessage, Locale } from '../../app/types';

/**
 * Feature: profanity-ai-chatbot, Property 3: API 페이로드 구성 무결성
 *
 * For any conversation history and user message, the Ollama API message array
 * must have system prompt as the first element, followed by all history messages
 * in their original order.
 *
 * Validates: Requirements 4.4, 6.3
 */

// Arbitrary for generating OllamaMessage objects (user or assistant only, no system)
const ollamaMessageArb: fc.Arbitrary<OllamaMessage> = fc.record({
  role: fc.constantFrom<'user' | 'assistant'>('user', 'assistant'),
  content: fc.string({ minLength: 1, maxLength: 200 }),
  images: fc.constant(undefined),
});

// Arbitrary for locale
const localeArb: fc.Arbitrary<Locale> = fc.constantFrom<Locale>('ko', 'en');

describe('Feature: profanity-ai-chatbot, Property 3: API 페이로드 구성 무결성', () => {
  it('should always have system prompt as the first element', () => {
    fc.assert(
      fc.property(
        fc.array(ollamaMessageArb, { minLength: 1, maxLength: 20 }),
        localeArb,
        (messages, locale) => {
          const result = buildOllamaMessages(messages, locale);

          // First element must be a system message
          expect(result[0].role).toBe('system');
          expect(result[0].content).toBe(getSystemPrompt(locale));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve all history messages in original order after system prompt', () => {
    fc.assert(
      fc.property(
        fc.array(ollamaMessageArb, { minLength: 1, maxLength: 20 }),
        localeArb,
        (messages, locale) => {
          const result = buildOllamaMessages(messages, locale);

          // Total length should be history messages + 1 (system prompt)
          expect(result.length).toBe(messages.length + 1);

          // All history messages should follow in original order
          for (let i = 0; i < messages.length; i++) {
            expect(result[i + 1].role).toBe(messages[i].role);
            expect(result[i + 1].content).toBe(messages[i].content);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should attach image to the last user message when image is provided', () => {
    fc.assert(
      fc.property(
        fc.array(ollamaMessageArb, { minLength: 1, maxLength: 10 }).filter(
          (msgs) => msgs.some((m) => m.role === 'user')
        ),
        localeArb,
        fc.base64String({ minLength: 10, maxLength: 50 }),
        (messages, locale, image) => {
          const result = buildOllamaMessages(messages, locale, image);

          // Find the last user message in result (skip system at index 0)
          const historyMessages = result.slice(1);
          let lastUserIndex = -1;
          for (let i = historyMessages.length - 1; i >= 0; i--) {
            if (historyMessages[i].role === 'user') {
              lastUserIndex = i;
              break;
            }
          }

          if (lastUserIndex >= 0) {
            expect(historyMessages[lastUserIndex].images).toEqual([image]);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not include images when no image is provided', () => {
    fc.assert(
      fc.property(
        fc.array(ollamaMessageArb, { minLength: 1, maxLength: 10 }),
        localeArb,
        (messages, locale) => {
          const result = buildOllamaMessages(messages, locale);

          // No message should have images attached
          for (const msg of result) {
            expect(msg.images).toBeUndefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
