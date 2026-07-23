export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  image?: string;
  imageFile?: string;
  timestamp: number;
  locale?: 'ko' | 'en';
}

export interface ChatSession {
  id: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  images?: string[];
}

export type Locale = 'ko' | 'en';

export interface I18nStrings {
  placeholder: string;
  newChat: string;
  connectionError: string;
  imageError: string;
  imageSizeError: string;
  greeting: string;
  regenerate: string;
}

export interface ChatRequest {
  messages: OllamaMessage[];
  image?: string;
}
