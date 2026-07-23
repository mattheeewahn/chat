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
    >
      <div className="flex flex-col max-w-[85%] sm:max-w-[75%]">
        <div
          className={`rounded-lg px-4 py-2 ${
            isUser
              ? 'bg-bg-inverse text-text-inverse dark:bg-dark-text-primary dark:text-dark-bg-primary'
              : 'bg-bg-secondary text-text-primary dark:bg-dark-bg-secondary dark:text-dark-text-primary'
          }`}
        >
          {message.image && (
            <div className="mb-2">
              <img src={`data:image/jpeg;base64,${message.image}`} alt="" className="max-w-full max-h-48 rounded" />
            </div>
          )}
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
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
        {isAssistant && message.content && !isStreaming && (
          <div className="flex items-center gap-2 mt-1 ml-1">
            {onSpeak && (
              <button
                type="button"
                onClick={() =>
                  isSpeakingThis
                    ? onStopSpeak?.()
                    : onSpeak(message.content, (message.locale as 'ko' | 'en') || 'en', message.id)
                }
                className="text-[11px] text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary"
              >
                {isSpeakingThis ? 'stop' : 'speak'}
              </button>
            )}
            {showRegenerate && isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="text-[11px] text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary"
              >
                retry
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
