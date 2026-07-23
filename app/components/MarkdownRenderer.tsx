'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-sm max-w-none break-words">
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match;

            if (isInline) {
              return (
                <code
                  className="px-1 py-0.5 rounded bg-bg-tertiary text-text-primary text-sm font-mono dark:bg-dark-bg-tertiary dark:text-dark-text-primary"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <pre className="overflow-x-auto rounded p-3 bg-bg-tertiary text-text-primary text-sm font-mono dark:bg-dark-bg-tertiary dark:text-dark-text-primary">
                <code className={className} {...props}>
                  {children}
                </code>
              </pre>
            );
          },
          p({ children }) {
            return <p className="mb-2 last:mb-0">{children}</p>;
          },
          ul({ children }) {
            return <ul className="list-disc pl-4 mb-2">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="list-decimal pl-4 mb-2">{children}</ol>;
          },
          li({ children }) {
            return <li className="mb-1">{children}</li>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
