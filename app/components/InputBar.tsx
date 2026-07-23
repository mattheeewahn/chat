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
    setPreviewUrl(URL.createObjectURL(file));
  }, []);

  const handleImageError = useCallback((error: 'format' | 'size') => {
    setImageError(error === 'format' ? (imageFormatError || 'bad format') : (imageSizeError || 'too large'));
    setTimeout(() => setImageError(null), 3000);
  }, [imageFormatError, imageSizeError]);

  const clearImage = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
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
      {previewUrl && (
        <div className="mb-2 flex items-center gap-2">
          <img src={previewUrl} alt="" className="h-12 w-12 rounded object-cover border border-border-default dark:border-dark-border-default" />
          <button type="button" onClick={clearImage} className="text-xs text-text-tertiary hover:text-text-primary dark:text-dark-text-tertiary dark:hover:text-dark-text-primary">remove</button>
        </div>
      )}

      {imageError && (
        <p className="mb-2 text-xs text-text-tertiary dark:text-dark-text-tertiary" role="alert">{imageError}</p>
      )}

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
          className="flex-1 min-w-0 resize-none rounded border border-border-default bg-bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus-visible:border-accent dark:border-dark-border-default dark:bg-dark-bg-secondary dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary dark:focus-visible:border-dark-text-tertiary disabled:opacity-50"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={isLoading || (!text.trim() && !selectedImage)}
          className="px-3 py-2 text-xs rounded bg-bg-inverse text-text-inverse disabled:opacity-30 dark:bg-dark-text-primary dark:text-dark-bg-primary"
        >
          send
        </button>
      </div>
    </div>
  );
}
