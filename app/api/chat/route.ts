import { NextRequest } from 'next/server';
import { chat } from '../../lib/ollama';
import { getSystemPrompt } from '../../lib/systemPrompt';
import { buildOllamaMessages } from '../../lib/messageBuilder';
import type { ChatRequest, Locale } from '../../types';

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, image } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Detect locale from the last user message or default to 'en'
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const locale: Locale = detectLanguage(lastUserMessage?.content || '');

    // Build the full message array for Ollama
    const ollamaMessages = buildOllamaMessages(messages, locale, image);

    // Create streaming response
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        try {
          const hasImages = !!image;
          for await (const token of chat({ messages: ollamaMessages, images: hasImages ? [image!] : undefined })) {
            const chunk = JSON.stringify({ content: token, done: false }) + '\n';
            controller.enqueue(encoder.encode(chunk));
          }

          // Send final done signal
          const doneChunk = JSON.stringify({ content: '', done: true }) + '\n';
          controller.enqueue(encoder.encode(doneChunk));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          const errorChunk = JSON.stringify({ error: errorMessage, done: true }) + '\n';
          controller.enqueue(encoder.encode(errorChunk));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Invalid request body' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * 간단한 언어 감지: 한글 문자가 포함되어 있으면 'ko', 아니면 'en'
 */
function detectLanguage(text: string): Locale {
  const koreanRegex = /[\u3131-\u3163\uac00-\ud7a3]/;
  return koreanRegex.test(text) ? 'ko' : 'en';
}
