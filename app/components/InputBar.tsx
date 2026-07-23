'use client';

import { useState, useRef, useCallback } from 'react';
import ImageUpload from './ImageUpload';

interface InputBarProps {
  onSend: (message: string, image?: File) => void;
  isLoading: boolean;
  placeholder: string;
  imageFormatError?: string;
  imageSizeError?: string;
}

export default function InputBar({ onSend, isLoading, placeholder, imageFormatError, imageSizeError }: InputBarProps) {
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleImageSelect = useCallback((file: File) => {
    setSelectedImage(file);
    setImageError(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, []);

  const handleImageError = useCallback((error: 'format' | 'size') => {
    const formatMsg = imageFormatError || 'Invalid format';
    const sizeMsg = imageSizeError || 'File too large';
    setImageError(error === 'format' ? formatMsg : sizeMsg);
    setTimeout(() => setImageError(null), 3000);
  }, [imageFormatError, imageSizeError]);

  const clearImage = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(null);
    setPreviewUrl(null);
  }, [previewUrl]);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed && !selectedImage) return;
    if (isLoading) return;

    onSend(trimmed, selectedImage || undefined);
    setText('');
    clearImage();

    // Refocus textarea
    textareaRef.current?.focus();
  }, [text, selectedImage, isLoading, onSend, clearImage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div id="chat-input" className="border-t border-border-default bg-bg-primary dark:border-dark-border-default dark:bg-dark-bg-primary px-4 py-3">
      {/* Image preview */}
      {previewUrl && (
        <div className="mb-2 flex items-center gap-2">
          <div className="relative">
            <img
              src={previewUrl}
              alt="Selected image preview"
              className="h-16 w-16 rounded object-cover border border-border-default dark:border-dark-border-default"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full bg-bg-inverse text-text-inverse text-xs dark:bg-dark-text-primary dark:text-dark-bg-primary"
              aria-label="Remove image"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Error message */}
      {imageError && (
        <p className="mb-2 text-sm text-text-tertiary dark:text-dark-text-tertiary break-words" role="alert">
          {imageError}
        </p>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2">
        <ImageUpload onImageSelect={handleImageSelect} onError={handleImageError} />

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          rows={1}
          className="flex-1 min-w-0 resize-none rounded border border-border-default bg-bg-secondary px-3 py-2 text-text-primary placeholder:text-text-tertiary focus:outline-none focus-visible:border-accent dark:border-dark-border-default dark:bg-dark-bg-secondary dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary dark:focus-visible:border-dark-text-tertiary disabled:opacity-50"
          aria-label="Message input"
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={isLoading || (!text.trim() && !selectedImage)}
          className="p-2 rounded bg-bg-inverse text-text-inverse hover:bg-accent-hover disabled:opacity-30 dark:bg-dark-text-primary dark:text-dark-bg-primary dark:hover:bg-dark-text-secondary transition-colors"
          aria-label="Send message"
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
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
