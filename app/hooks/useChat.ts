'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Message, OllamaMessage } from '../types';
import { useStorage } from './useStorage';
import { useLocale } from './useLocale';
import { fileToBase64 } from '../lib/imageUtils';
import { generateId } from '../lib/storage';

/**
 * 채팅 로직을 관리하는 훅.
 * - 메시지 전송 (텍스트 + 이미지)
 * - 스트리밍 응답 수신
 * - 상태 관리 (isLoading, isStreaming)
 * - useStorage를 통한 영속화
 * - useLocale을 통한 다국어 인사말
 */
export function useChat() {
  const { session, isLoaded, updateSession, createNewSession } = useStorage();
  const { locale, strings, toggleLocale } = useLocale();
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const messages = session?.messages ?? [];

  // 초기 로드: 세션에 메시지가 없으면 인사말 추가
  const hasAddedGreeting = useRef(false);
  useEffect(() => {
    if (isLoaded && session && session.messages.length === 0 && !hasAddedGreeting.current) {
      hasAddedGreeting.current = true;
      const greetingMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: strings.greeting,
        timestamp: Date.now(),
        locale,
      };
      updateSession((prev) => ({
        ...prev,
        messages: [...prev.messages, greetingMessage],
        updatedAt: Date.now(),
      }));
    }
  }, [isLoaded, session, strings.greeting, locale, updateSession]);

  /**
   * 메시지 전송: 사용자 메시지를 추가하고 API를 호출하여 스트리밍 응답을 수신한다.
   */
  const sendMessage = useCallback(
    async (text: string, imageFile?: File) => {
      if (isLoading) return;
      if (!text.trim() && !imageFile) return;

      setIsLoading(true);

      // 1. 사용자 메시지 생성
      let imageBase64: string | undefined;
      if (imageFile) {
        try {
          imageBase64 = await fileToBase64(imageFile);
        } catch {
          // 이미지 변환 실패 시 텍스트만 전송
        }
      }

      const userMessage: Message = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
        locale,
        ...(imageBase64 && { imageFile: imageBase64 }),
      };

      // 2. 어시스턴트 플레이스홀더 메시지 생성
      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: Date.now() + 1,
        locale,
      };

      // 3. 세션에 메시지 추가
      updateSession((prev) => ({
        ...prev,
        messages: [...prev.messages, userMessage, assistantMessage],
        updatedAt: Date.now(),
      }));

      // 4. OllamaMessage 배열 구성 (system prompt 제외 - API route가 추가)
      const currentMessages = session?.messages ?? [];
      const ollamaMessages: OllamaMessage[] = [
        ...currentMessages
          .filter((m) => m.role !== 'system')
          .map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          })),
        { role: 'user' as const, content: text },
      ];

      // 5. API 호출 및 스트리밍 수신
      setIsStreaming(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: ollamaMessages,
            ...(imageBase64 && { image: imageBase64 }),
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response body');

        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            try {
              const chunk = JSON.parse(trimmed);
              if (chunk.error) {
                throw new Error(chunk.error);
              }
              if (chunk.content) {
                fullContent += chunk.content;
                // 스트리밍 중 어시스턴트 메시지 업데이트
                updateSession((prev) => {
                  const msgs = [...prev.messages];
                  const lastIdx = msgs.length - 1;
                  if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
                    msgs[lastIdx] = { ...msgs[lastIdx], content: fullContent };
                  }
                  return { ...prev, messages: msgs, updatedAt: Date.now() };
                });
              }
            } catch (e) {
              if (e instanceof SyntaxError) continue;
              throw e;
            }
          }
        }

        // 남은 버퍼 처리
        if (buffer.trim()) {
          try {
            const chunk = JSON.parse(buffer.trim());
            if (chunk.content) {
              fullContent += chunk.content;
              updateSession((prev) => {
                const msgs = [...prev.messages];
                const lastIdx = msgs.length - 1;
                if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
                  msgs[lastIdx] = { ...msgs[lastIdx], content: fullContent };
                }
                return { ...prev, messages: msgs, updatedAt: Date.now() };
              });
            }
          } catch {
            // skip malformed
          }
        }
      } catch (error) {
        // AbortError는 무시
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        // 에러 시 욕설 페르소나 스타일 에러 메시지
        const errorContent = strings.connectionError;
        updateSession((prev) => {
          const msgs = [...prev.messages];
          const lastIdx = msgs.length - 1;
          if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
            msgs[lastIdx] = { ...msgs[lastIdx], content: errorContent };
          }
          return { ...prev, messages: msgs, updatedAt: Date.now() };
        });
      } finally {
        setIsStreaming(false);
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [isLoading, session, locale, strings, updateSession]
  );

  /**
   * 새 대화 시작: 세션을 초기화하고 인사말을 추가한다.
   */
  const startNewChat = useCallback(() => {
    hasAddedGreeting.current = false;
    const newSession = createNewSession();

    const greetingMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: strings.greeting,
      timestamp: Date.now(),
      locale,
    };

    updateSession((prev) => ({
      ...prev,
      messages: [greetingMessage],
      updatedAt: Date.now(),
    }));
  }, [createNewSession, updateSession, strings.greeting, locale]);

  return {
    messages,
    isLoading,
    isStreaming,
    locale,
    strings,
    toggleLocale,
    sendMessage,
    startNewChat,
    isLoaded,
  };
}
