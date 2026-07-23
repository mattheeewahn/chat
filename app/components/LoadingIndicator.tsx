'use client';

export default function LoadingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-2" role="status" aria-label="Loading">
      <span className="w-2 h-2 rounded-full bg-text-tertiary animate-pulse" />
      <span className="w-2 h-2 rounded-full bg-text-tertiary animate-pulse [animation-delay:150ms]" />
      <span className="w-2 h-2 rounded-full bg-text-tertiary animate-pulse [animation-delay:300ms]" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
