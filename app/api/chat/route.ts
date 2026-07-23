import { NextRequest } from 'next/server';
import { chat } from '../../lib/ollama';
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

    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const locale: Locale = detectLanguage(lastUserMessage?.content || '');

    const ollamaMessages = buildOllamaMessages(messages, locale, image);

    // Collect full response (no streaming to client)
    let fullContent = '';
    try {
      const hasImages = !!image;
      for await (const token of chat({ messages: ollamaMessages, images: hasImages ? [image!] : undefined })) {
        fullContent += token;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return new Response(
        JSON.stringify({ error: errorMessage, done: true }) + '\n',
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
      );
    }

    // Return full response at once
    const result = JSON.stringify({ content: fullContent, done: true }) + '\n';
    return new Response(result, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Invalid request body' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

function detectLanguage(text: string): Locale {
  const koreanRegex = /[\u3131-\u3163\uac00-\ud7a3]/;
  return koreanRegex.test(text) ? 'ko' : 'en';
}
