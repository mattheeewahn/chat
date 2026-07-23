'use client';

import { useEffect, useRef } from 'react';
import type { Message } from '../types';
import MessageBubble from './MessageBubble';

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
  onRegenerate?: () => void;
  onSpeak?: (text: string, locale: 'ko' | 'en', messageId: string) => void;
  onStopSpeak?: () => void;
  speakingId?: string | null;
}

export default function MessageList({
  messages,
  isStreaming,
  onRegenerate,
  onSpeak,
  onStopSpeak,
  speakingId,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Find last assistant message index
  let lastAssistantIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') {
      lastAssistantIndex = i;
      break;
    }
  }

  return (
    <div
      className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
      role="log"
      aria-live="polite"
      aria-label="Chat messages"
    >
      {messages.map((message, index) => (
        <MessageBubble
          key={message.id}
          message={message}
          isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
          isLastAssistant={index === lastAssistantIndex}
          showRegenerate={!isStreaming}
          onRegenerate={onRegenerate}
          onSpeak={onSpeak}
          onStopSpeak={onStopSpeak}
          isSpeakingThis={speakingId === message.id}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
