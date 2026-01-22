/**
 * Input validation and sanitization utilities for Edge Functions (Deno)
 * Prevents XSS attacks and ensures data integrity
 */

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
 * Validate text message input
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

  // Check length
  if (trimmed.length < VALIDATION_LIMITS.TEXT_MESSAGE_MIN_LENGTH) {
    errors.push('Message cannot be empty');
  }
  if (trimmed.length > VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH) {
    errors.push(`Message cannot exceed ${VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH} characters`);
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
 * Validate image prompt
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

  // Check length
  if (trimmed.length < VALIDATION_LIMITS.IMAGE_PROMPT_MIN_LENGTH) {
    errors.push('Prompt cannot be empty');
  }
  if (trimmed.length > VALIDATION_LIMITS.IMAGE_PROMPT_MAX_LENGTH) {
    errors.push(`Prompt cannot exceed ${VALIDATION_LIMITS.IMAGE_PROMPT_MAX_LENGTH} characters`);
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
 * Validate message array structure and content
 */
export function validateMessagesArray(messages: unknown[]): ValidationResult {
  const errors: string[] = [];

  // Check array size
  if (messages.length > VALIDATION_LIMITS.MAX_MESSAGES_ARRAY_SIZE) {
    errors.push(`Cannot send more than ${VALIDATION_LIMITS.MAX_MESSAGES_ARRAY_SIZE} messages at once`);
  }

  // Validate each message structure
  let totalLength = 0;
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    
    if (!message || typeof message !== 'object') {
      errors.push(`Message ${i + 1}: Invalid message structure`);
      continue;
    }

    const msg = message as Record<string, unknown>;
    
    // Check role
    if (msg.role !== 'user' && msg.role !== 'assistant') {
      errors.push(`Message ${i + 1}: Invalid role, must be 'user' or 'assistant'`);
    }

    // Check content
    if (typeof msg.content !== 'string') {
      errors.push(`Message ${i + 1}: Content must be a string`);
    } else {
      const content = msg.content as string;
      if (content.length < 1) {
        errors.push(`Message ${i + 1}: Content cannot be empty`);
      }
      if (content.length > VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH) {
        errors.push(`Message ${i + 1}: Content cannot exceed ${VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH} characters`);
      }
      totalLength += content.length;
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
