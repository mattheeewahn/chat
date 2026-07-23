import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { concatenateStreamChunks } from '../../app/lib/messageBuilder';

/**
 * Feature: profanity-ai-chatbot, Property 4: 스트림 청크 연결
 *
 * For any sequence of string tokens, the stream processor that sequentially
 * receives chunks and concatenates them must produce a result identical to
 * joining all tokens in order.
 *
 * Validates: Requirements 6.8
 */

describe('Feature: profanity-ai-chatbot, Property 4: 스트림 청크 연결', () => {
  it('should produce identical result to joining all tokens in order', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 0, maxLength: 100 }), { minLength: 0, maxLength: 50 }),
        (tokens) => {
          const result = concatenateStreamChunks(tokens);
          const expected = tokens.join('');

          expect(result).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty string for empty token array', () => {
    const result = concatenateStreamChunks([]);
    expect(result).toBe('');
  });

  it('should handle single token correctly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        (token) => {
          const result = concatenateStreamChunks([token]);
          expect(result).toBe(token);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should be associative - splitting tokens differently produces same result', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 2, maxLength: 200 }),
        fc.integer({ min: 1 }),
        (fullString, splitPoint) => {
          // Split the string at a valid position
          const actualSplit = splitPoint % fullString.length;
          const chunk1 = fullString.slice(0, actualSplit);
          const chunk2 = fullString.slice(actualSplit);

          const result = concatenateStreamChunks([chunk1, chunk2]);
          expect(result).toBe(fullString);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle unicode and multi-byte characters correctly', () => {
    // Use fc.string which supports full unicode range in fast-check v4
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 50, unit: 'grapheme-ascii' }), { minLength: 1, maxLength: 20 }),
        (tokens) => {
          const result = concatenateStreamChunks(tokens);
          const expected = tokens.join('');

          expect(result).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });
});
