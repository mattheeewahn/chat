import type { OllamaMessage } from '../types';

const TIMEOUT_MS = 30000;
const RETRY_DELAY_MS = 2000;

function getBaseUrl() {
  return process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
}

function getDefaultModel() {
  return process.env.OLLAMA_MODEL || 'gemma3:1b';
}

function getVisionModel() {
  return process.env.OLLAMA_VISION_MODEL || 'gemma3:1b';
}

interface OllamaChatParams {
  model?: string;
  messages: OllamaMessage[];
  stream?: boolean;
  images?: string[];
}

interface OllamaStreamChunk {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
}

/**
 * Ollama 서버 건강 체크.
 * GET /api/tags 엔드포인트로 서버 가용성을 확인한다.
 */
export async function isAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(`${getBaseUrl()}/api/tags`, {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Ollama API에 스트리밍 채팅 요청을 보내고 토큰을 AsyncGenerator로 반환한다.
 * 연결 실패 시 1회 재시도 (2초 대기).
 */
export async function* chat(params: OllamaChatParams): AsyncGenerator<string> {
  const hasImages = params.images && params.images.length > 0;
  const model = params.model || (hasImages ? getVisionModel() : getDefaultModel());

  const body = {
    model,
    messages: params.messages,
    stream: true,
  };

  const response = await fetchWithRetry(`${getBaseUrl()}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error('No response body from Ollama');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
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
          const chunk: OllamaStreamChunk = JSON.parse(trimmed);
          if (chunk.message?.content) {
            yield chunk.message.content;
          }
          if (chunk.done) {
            return;
          }
        } catch {
          // Skip malformed JSON lines
        }
      }
    }

    // Process remaining buffer
    if (buffer.trim()) {
      try {
        const chunk: OllamaStreamChunk = JSON.parse(buffer.trim());
        if (chunk.message?.content) {
          yield chunk.message.content;
        }
      } catch {
        // Skip malformed JSON
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * 타임아웃 및 재시도를 포함한 fetch 래퍼.
 * 연결 실패 시 2초 대기 후 1회 재시도한다.
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = 1
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      if (attempt < retries) {
        await delay(RETRY_DELAY_MS);
        continue;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Ollama request timed out (30s)');
      }

      throw new Error(
        `Failed to connect to Ollama server: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  throw new Error('Failed to connect to Ollama server after retries');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 메시지 배열에서 이미지가 포함된 경우, 해당 모델을 선택한다.
 */
export function getModelForRequest(hasImages: boolean): string {
  return hasImages ? getVisionModel() : getDefaultModel();
}
