import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { detectLocale } from '../../app/lib/i18n';

/**
 * Feature: profanity-ai-chatbot, Property 6: 브라우저 언어 감지 매핑
 *
 * For any browser language string, strings starting with 'ko' map to 'ko' locale,
 * all others map to 'en' locale.
 *
 * Validates: Requirements 7.4
 */
describe('Feature: profanity-ai-chatbot, Property 6: 브라우저 언어 감지 매핑', () => {
  // Arbitrary for browser language strings that start with 'ko'
  const koLanguageArb = fc.constantFrom(
    'ko', 'ko-KR', 'ko-KP'
  ).chain((prefix) =>
    fc.constantFrom('', '-extra', '-variant').map((suffix) => prefix + suffix)
  );

  // Arbitrary for random non-ko browser language strings
  const nonKoLanguageArb = fc.string({ minLength: 0, maxLength: 20 }).filter(
    (s) => !s.startsWith('ko')
  );

  // Arbitrary for common browser language strings that are not Korean
  const commonNonKoArb = fc.constantFrom(
    'en', 'en-US', 'en-GB', 'ja', 'ja-JP', 'zh', 'zh-CN', 'zh-TW',
    'fr', 'fr-FR', 'de', 'de-DE', 'es', 'es-ES', 'pt', 'pt-BR',
    'ru', 'it', 'ar', 'hi', ''
  );

  it('should map any string starting with "ko" to "ko" locale', () => {
    fc.assert(
      fc.property(koLanguageArb, (lang) => {
        const result = detectLocale(lang);
        expect(result).toBe('ko');
      }),
      { numRuns: 100 }
    );
  });

  it('should map any string not starting with "ko" to "en" locale', () => {
    fc.assert(
      fc.property(nonKoLanguageArb, (lang) => {
        const result = detectLocale(lang);
        expect(result).toBe('en');
      }),
      { numRuns: 100 }
    );
  });

  it('should map common non-Korean browser languages to "en" locale', () => {
    fc.assert(
      fc.property(commonNonKoArb, (lang) => {
        const result = detectLocale(lang);
        expect(result).toBe('en');
      }),
      { numRuns: 100 }
    );
  });
});
