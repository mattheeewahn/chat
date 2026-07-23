/**
 * 이미지 처리 유틸리티
 * - MIME 타입 검증
 * - 파일 크기 검증
 * - base64 변환
 */

export const SUPPORTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export type SupportedType = (typeof SUPPORTED_TYPES)[number];

export interface ImageValidationResult {
  valid: boolean;
  error?: 'format' | 'size';
}

/**
 * 이미지 파일의 MIME 타입과 크기를 검증한다.
 * - 지원 형식: image/jpeg, image/png, image/webp
 * - 최대 크기: 10MB
 */
export function validateImage(file: { type: string; size: number }): ImageValidationResult {
  if (!SUPPORTED_TYPES.includes(file.type as SupportedType)) {
    return { valid: false, error: 'format' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'size' };
  }

  return { valid: true };
}

/**
 * File 객체를 base64 문자열로 변환한다.
 * data URI prefix를 제거하고 순수 base64 데이터만 반환한다.
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;
      // "data:image/jpeg;base64,/9j/4A..." → "/9j/4A..."
      const base64 = result.split(',')[1] ?? '';
      resolve(base64);
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
}
