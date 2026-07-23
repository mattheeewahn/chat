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
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    onImageSelect(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="px-2 py-1 text-xs text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary"
      >
        img
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleChange}
        className="hidden"
      />
    </>
  );
}
