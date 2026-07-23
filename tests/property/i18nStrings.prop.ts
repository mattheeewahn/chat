import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { getStrings, getString } from '../../app/lib/i18n';
import type { Locale, I18nStrings } from '../../app/types';

/**
 * Feature: profanity-ai-chatbot, Property 5: 다국어 문자열 완전성
 *
 * For any supported locale (ko, en) and any UI key,
 * the i18n utility must return a non-empty valid translation string.
 *
 * Validates: Requirements 7.1
 */
describe('Feature: profanity-ai-chatbot, Property 5: 다국어 문자열 완전성', () => {
  const locales: Locale[] = ['ko', 'en'];
  const keys: (keyof I18nStrings)[] = [
    'placeholder',
    'newChat',
    'connectionError',
    'imageError',
    'imageSizeError',
    'greeting',
  ];

  const localeArb = fc.constantFrom<Locale>(...locales);
  const keyArb = fc.constantFrom<keyof I18nStrings>(...keys);

  it('should return a non-empty string for any locale and key combination', () => {
    fc.assert(
      fc.property(localeArb, keyArb, (locale, key) => {
        const result = getString(locale, key);
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should return a complete I18nStrings object for any locale', () => {
    fc.assert(
      fc.property(localeArb, (locale) => {
        const result = getStrings(locale);
        for (const key of keys) {
          expect(typeof result[key]).toBe('string');
          expect(result[key].length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 100 }
    );
  });
});
