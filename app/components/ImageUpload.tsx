'use client';

import { useRef } from 'react';
import { validateImage } from '../lib/imageUtils';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  onError: (error: 'format' | 'size') => void;
}

export default function ImageUpload({ onImageSelect, onError }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = validateImage(file);
    if (!result.valid) {
      onError(result.error!);
      // Reset input so the same file can be selected again
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    onImageSelect(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="p-2 text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary transition-colors"
        aria-label="Attach image"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
      />
    </>
  );
}
