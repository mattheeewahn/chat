'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Web Speech API (SpeechSynthesis) 를 사용하는 TTS 훅.
 * - speak(text, locale): 텍스트를 읽어줌
 * - stop(): 읽기 중단
 * - isSpeaking: 현재 읽고 있는지 여부
 * - speakingId: 현재 읽고 있는 메시지 ID
 */
export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback((text: string, locale: 'ko' | 'en', messageId?: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    // 이미 말하고 있으면 중단 후 새로 시작
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === 'ko' ? 'ko-KR' : 'en-US';

    // 적절한 음성 선택
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = locale === 'ko' ? 'ko' : 'en';
    const matchingVoice = voices.find((v) => v.lang.startsWith(langPrefix));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setSpeakingId(messageId ?? null);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingId(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeakingId(null);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingId(null);
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    speakingId,
  };
}
