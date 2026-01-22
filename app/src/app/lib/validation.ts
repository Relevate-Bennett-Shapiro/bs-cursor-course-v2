/**
 * Input validation and sanitization utilities
 * Prevents XSS attacks and ensures data integrity
 */

import { z } from 'zod';

// Validation constants
export const VALIDATION_LIMITS = {
  TEXT_MESSAGE_MAX_LENGTH: 10000,
  TEXT_MESSAGE_MIN_LENGTH: 1,
  IMAGE_PROMPT_MAX_LENGTH: 1000,
  IMAGE_PROMPT_MIN_LENGTH: 1,
  MAX_NEWLINES: 100,
  MAX_MESSAGES_ARRAY_SIZE: 100,
  MAX_TOTAL_CONTENT_LENGTH: 50000,
} as const;

// Validation result type
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitized?: string;
}

// Zod schemas for validation
const textMessageSchema = z
  .string()
  .min(VALIDATION_LIMITS.TEXT_MESSAGE_MIN_LENGTH, 'Message cannot be empty')
  .max(VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH, `Message cannot exceed ${VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH} characters`);

const imagePromptSchema = z
  .string()
  .min(VALIDATION_LIMITS.IMAGE_PROMPT_MIN_LENGTH, 'Prompt cannot be empty')
  .max(VALIDATION_LIMITS.IMAGE_PROMPT_MAX_LENGTH, `Prompt cannot exceed ${VALIDATION_LIMITS.IMAGE_PROMPT_MAX_LENGTH} characters`);

/**
 * Sanitize input by removing/escaping dangerous content
 */
export function sanitizeMessageInput(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }

  let sanitized = input;

  // Remove control characters except newline, tab, and carriage return
  sanitized = sanitized.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '');

  // Escape HTML entities to prevent XSS
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');

  // Remove dangerous script patterns
  const dangerousPatterns = [
    /javascript:/gi,
    /on\w+\s*=/gi, // onclick=, onerror=, etc.
    /<script/gi,
    /<\/script>/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi,
  ];

  for (const pattern of dangerousPatterns) {
    sanitized = sanitized.replace(pattern, '');
  }

  // Normalize whitespace (preserve intentional newlines and tabs)
  sanitized = sanitized.replace(/[ \t]+/g, ' '); // Multiple spaces/tabs to single space
  sanitized = sanitized.replace(/\r\n/g, '\n'); // Normalize line endings

  return sanitized.trim();
}

/**
 * Validate and sanitize text message input
 */
export function validateMessageInput(input: string): ValidationResult {
  const errors: string[] = [];

  // Trim input first
  const trimmed = input.trim();

  // Check if empty
  if (!trimmed) {
    return {
      isValid: false,
      errors: ['Message cannot be empty'],
    };
  }

  // Validate length
  const lengthResult = textMessageSchema.safeParse(trimmed);
  if (!lengthResult.success) {
    errors.push(...lengthResult.error.errors.map((e) => e.message));
  }

  // Check for excessive newlines (DoS prevention)
  const newlineCount = (trimmed.match(/\n/g) || []).length;
  if (newlineCount > VALIDATION_LIMITS.MAX_NEWLINES) {
    errors.push(`Message cannot contain more than ${VALIDATION_LIMITS.MAX_NEWLINES} newlines`);
  }

  // Sanitize the input
  const sanitized = sanitizeMessageInput(trimmed);

  return {
    isValid: errors.length === 0,
    errors,
    sanitized,
  };
}

/**
 * Validate and sanitize image prompt
 */
export function validateImagePrompt(prompt: string): ValidationResult {
  const errors: string[] = [];

  // Trim input first
  const trimmed = prompt.trim();

  // Check if empty
  if (!trimmed) {
    return {
      isValid: false,
      errors: ['Prompt cannot be empty'],
    };
  }

  // Validate length
  const lengthResult = imagePromptSchema.safeParse(trimmed);
  if (!lengthResult.success) {
    errors.push(...lengthResult.error.errors.map((e) => e.message));
  }

  // Sanitize the input
  const sanitized = sanitizeMessageInput(trimmed);

  return {
    isValid: errors.length === 0,
    errors,
    sanitized,
  };
}

/**
 * Sanitize content for safe display (additional layer for rendering)
 */
export function sanitizeForDisplay(content: string): string {
  if (!content || typeof content !== 'string') {
    return '';
  }

  // React already escapes by default, but this adds extra safety
  // Escape HTML entities
  return content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Validate message array structure and content
 */
export function validateMessagesArray(messages: unknown[]): ValidationResult {
  const errors: string[] = [];

  // Check array size
  if (messages.length > VALIDATION_LIMITS.MAX_MESSAGES_ARRAY_SIZE) {
    errors.push(`Cannot send more than ${VALIDATION_LIMITS.MAX_MESSAGES_ARRAY_SIZE} messages at once`);
  }

  // Validate each message structure
  const messageSchema = z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().min(1).max(VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH),
  });

  let totalLength = 0;
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const result = messageSchema.safeParse(message);
    if (!result.success) {
      errors.push(`Message ${i + 1}: ${result.error.errors.map((e) => e.message).join(', ')}`);
    } else {
      totalLength += result.data.content.length;
    }
  }

  // Check total content length
  if (totalLength > VALIDATION_LIMITS.MAX_TOTAL_CONTENT_LENGTH) {
    errors.push(`Total message content cannot exceed ${VALIDATION_LIMITS.MAX_TOTAL_CONTENT_LENGTH} characters`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate URL (for image URLs)
 */
export function validateUrl(url: string): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }

  try {
    const parsed = new URL(url);
    // Only allow http and https protocols
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
