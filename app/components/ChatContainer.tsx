'use client';

import { useChat } from '../hooks/useChat';
import { useTheme } from '../hooks/useTheme';
import { useTTS } from '../hooks/useTTS';
import Header from './Header';
import MessageList from './MessageList';
import InputBar from './InputBar';
import LoadingIndicator from './LoadingIndicator';

/**
 * 채팅 전체 UI를 조합하는 컨테이너 컴포넌트.
 * Header + MessageList + InputBar를 결합하고 상태/콜백을 전달한다.
 */
export default function ChatContainer() {
  const {
    messages,
    isLoading,
    isStreaming,
    locale,
    strings,
    toggleLocale,
    sendMessage,
    startNewChat,
    regenerate,
    isLoaded,
  } = useChat();

  const { preference, cycleTheme } = useTheme();
  const { speak, stop, isSpeaking, speakingId } = useTTS();

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-primary dark:bg-dark-bg-primary">
        <LoadingIndicator />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-bg-primary dark:bg-dark-bg-primary">
      <a
        href="#chat-input"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded focus:bg-bg-inverse focus:text-text-inverse dark:focus:bg-dark-text-primary dark:focus:text-dark-bg-primary"
      >
        Skip to chat input
      </a>
      <Header
        onNewChat={startNewChat}
        locale={locale}
        onToggleLocale={toggleLocale}
        themePreference={preference}
        onCycleTheme={cycleTheme}
      />
      <main className="flex flex-1 flex-col overflow-hidden mx-auto w-full max-w-4xl">
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          onRegenerate={regenerate}
          onSpeak={speak}
          onStopSpeak={stop}
          speakingId={speakingId}
        />
        <InputBar
          onSend={sendMessage}
          isLoading={isLoading}
          placeholder={strings.placeholder}
          imageFormatError={strings.imageError}
          imageSizeError={strings.imageSizeError}
        />
      </main>
    </div>
  );
}
