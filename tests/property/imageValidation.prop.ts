import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  validateImage,
  SUPPORTED_TYPES,
  MAX_FILE_SIZE,
} from '../../app/lib/imageUtils';

/**
 * Feature: profanity-ai-chatbot, Property 1: 이미지 유효성 검증
 *
 * For any file object, if MIME type is one of image/jpeg, image/png, image/webp
 * AND size is <= 10MB, upload should be allowed. Otherwise, it should be rejected.
 *
 * Validates: Requirements 3.2, 3.3, 3.4
 */

// Arbitrary: valid MIME types
const validTypeArb = fc.constantFrom(...SUPPORTED_TYPES);

// Arbitrary: invalid MIME types (not in SUPPORTED_TYPES)
const invalidTypeArb = fc
  .string({ minLength: 1, maxLength: 50 })
  .filter((s) => !(SUPPORTED_TYPES as readonly string[]).includes(s));

// Arbitrary: valid file size (0 to MAX_FILE_SIZE inclusive)
const validSizeArb = fc.integer({ min: 0, max: MAX_FILE_SIZE });

// Arbitrary: invalid file size (greater than MAX_FILE_SIZE)
const invalidSizeArb = fc.integer({ min: MAX_FILE_SIZE + 1, max: MAX_FILE_SIZE * 3 });

describe('Feature: profanity-ai-chatbot, Property 1: 이미지 유효성 검증', () => {
  it('should allow upload when MIME type is supported AND size <= 10MB', () => {
    fc.assert(
      fc.property(validTypeArb, validSizeArb, (type, size) => {
        const result = validateImage({ type, size });
        expect(result.valid).toBe(true);
        expect(result.error).toBeUndefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject upload when MIME type is not supported', () => {
    fc.assert(
      fc.property(invalidTypeArb, validSizeArb, (type, size) => {
        const result = validateImage({ type, size });
        expect(result.valid).toBe(false);
        expect(result.error).toBe('format');
      }),
      { numRuns: 100 }
    );
  });

  it('should reject upload when size exceeds 10MB', () => {
    fc.assert(
      fc.property(validTypeArb, invalidSizeArb, (type, size) => {
        const result = validateImage({ type, size });
        expect(result.valid).toBe(false);
        expect(result.error).toBe('size');
      }),
      { numRuns: 100 }
    );
  });

  it('should reject with format error when both type is invalid AND size exceeds limit', () => {
    fc.assert(
      fc.property(invalidTypeArb, invalidSizeArb, (type, size) => {
        const result = validateImage({ type, size });
        expect(result.valid).toBe(false);
        // Format is checked first, so error should be 'format'
        expect(result.error).toBe('format');
      }),
      { numRuns: 100 }
    );
  });
});
