'use client';

import type { Message } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import LoadingIndicator from './LoadingIndicator';

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
  isLastAssistant?: boolean;
  showRegenerate?: boolean;
  onRegenerate?: () => void;
  onSpeak?: (text: string, locale: 'ko' | 'en', messageId: string) => void;
  onStopSpeak?: () => void;
  isSpeakingThis?: boolean;
}

export default function MessageBubble({
  message,
  isStreaming,
  isLastAssistant,
  showRegenerate,
  onRegenerate,
  onSpeak,
  onStopSpeak,
  isSpeakingThis,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  return (
    <div
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
      role="article"
      aria-label={isUser ? 'User message' : 'Bot message'}
    >
      <div className="flex flex-col">
        <div
          className={`max-w-[85%] sm:max-w-[80%] rounded-lg px-4 py-2 ${
            isUser
              ? 'bg-bg-inverse text-text-inverse dark:bg-dark-text-primary dark:text-dark-bg-primary'
              : 'bg-bg-secondary text-text-primary dark:bg-dark-bg-secondary dark:text-dark-text-primary'
          }`}
        >
          {message.image && (
            <div className="mb-2">
              <img
                src={`data:image/jpeg;base64,${message.image}`}
                alt="Attached image"
                className="max-w-full max-h-48 rounded"
              />
            </div>
          )}
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <>
              {message.content ? (
                <MarkdownRenderer content={message.content} />
              ) : isStreaming ? (
                <LoadingIndicator />
              ) : null}
            </>
          )}
        </div>
        {/* Action buttons for assistant messages */}
        {isAssistant && message.content && !isStreaming && (
          <div className="flex items-center gap-1 mt-1 ml-1">
            {/* TTS button */}
            {onSpeak && (
              <button
                type="button"
                onClick={() =>
                  isSpeakingThis
                    ? onStopSpeak?.()
                    : onSpeak(message.content, (message.locale as 'ko' | 'en') || 'en', message.id)
                }
                className="p-1 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-secondary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary dark:hover:bg-dark-bg-secondary transition-colors"
                aria-label={isSpeakingThis ? 'Stop speaking' : 'Read aloud'}
              >
                {isSpeakingThis ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
            )}
            {/* Regenerate button */}
            {showRegenerate && isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="p-1 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-secondary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary dark:hover:bg-dark-bg-secondary transition-colors"
                aria-label="Regenerate response"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="1 4 1 10 7 10" />
                  <polyline points="23 20 23 14 17 14" />
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
