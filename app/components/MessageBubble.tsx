'use client';

import type { Message } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import LoadingIndicator from './LoadingIndicator';

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

export default function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
      role="article"
      aria-label={isUser ? 'User message' : 'Bot message'}
    >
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
    </div>
  );
}
