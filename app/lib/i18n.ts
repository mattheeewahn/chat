import type { I18nStrings, Locale } from '../types';

const strings: Record<Locale, I18nStrings> = {
  ko: {
    placeholder: '메시지를 입력해라...',
    newChat: '새 대화',
    connectionError: '야 씨발 서버가 뒤졌어. 잠깐 기다려봐.',
    imageError: '이게 뭔 파일이야? JPEG, PNG, WEBP만 받는다고 개새끼야.',
    imageSizeError: '10MB 넘는 걸 왜 올려 ㅅㅂ. 좀 줄여서 다시 올려.',
    greeting: '야 뭐하러 왔어 시발. 뭐 궁금한 거 있으면 빨리 물어봐.',
  },
  en: {
    placeholder: 'Type your message...',
    newChat: 'New Chat',
    connectionError: 'Shit, the server is dead. Wait a sec.',
    imageError: 'What the fuck is this file? JPEG, PNG, WEBP only, dumbass.',
    imageSizeError: 'Over 10MB? Are you fucking kidding me? Compress that shit.',
    greeting: 'What the fuck do you want? Ask me something already.',
  },
};

/**
 * 브라우저 언어 문자열에서 로케일을 감지한다.
 * 'ko'로 시작하면 'ko', 그 외는 'en'으로 매핑.
 */
export function detectLocale(browserLanguage: string): Locale {
  if (browserLanguage.startsWith('ko')) {
    return 'ko';
  }
  return 'en';
}

/**
 * 주어진 로케일에 대한 번역 문자열을 반환한다.
 */
export function getStrings(locale: Locale): I18nStrings {
  return strings[locale];
}

/**
 * 주어진 로케일과 키에 대한 번역 문자열을 반환한다.
 */
export function getString(locale: Locale, key: keyof I18nStrings): string {
  return strings[locale][key];
}

export { strings };
