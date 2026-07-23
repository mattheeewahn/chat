import type { OllamaMessage, Locale } from '../types';
import { getSystemPrompt } from './systemPrompt';

/**
 * 대화 히스토리와 시스템 프롬프트를 조합하여 Ollama API에 전달할 메시지 배열을 구성한다.
 *
 * 구조:
 * 1. System Prompt (첫 번째 요소)
 * 2. 대화 히스토리 메시지들 (원래 순서 유지)
 *
 * 이미지가 제공된 경우, 마지막 user 메시지에 이미지를 첨부한다.
 */
export function buildOllamaMessages(
  messages: OllamaMessage[],
  locale: Locale,
  image?: string
): OllamaMessage[] {
  const systemMessage: OllamaMessage = {
    role: 'system',
    content: getSystemPrompt(locale),
  };

  // Filter out any existing system messages from history (we use our own)
  const historyMessages = messages.filter((m) => m.role !== 'system');

  // If image is provided, attach to the last user message
  let lastUserIndex = -1;
  for (let i = historyMessages.length - 1; i >= 0; i--) {
    if (historyMessages[i].role === 'user') {
      lastUserIndex = i;
      break;
    }
  }

  const processedMessages: OllamaMessage[] = historyMessages.map((msg, index) => {
    if (image && index === lastUserIndex) {
      return { ...msg, images: [image] };
    }
    return { ...msg };
  });

  return [systemMessage, ...processedMessages];
}

/**
 * 스트림에서 수신한 청크들을 연결하여 최종 문자열을 생성한다.
 * 순차적으로 수신된 토큰들을 순서대로 결합한다.
 */
export function concatenateStreamChunks(chunks: string[]): string {
  return chunks.join('');
}
