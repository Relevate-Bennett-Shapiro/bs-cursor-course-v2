/**
 * Message role types
 * 
 * Represents the role of a message sender in a chat conversation.
 * - 'user': Message sent by the user
 * - 'assistant': Message sent by the AI assistant
 * 
 * @example
 * ```typescript
 * const role: MessageRole = 'user';
 * ```
 */
export type MessageRole = 'user' | 'assistant';

/**
 * Message role enum for type safety
 * 
 * Provides enum values for message roles to ensure type safety
 * and prevent typos in role assignments.
 * 
 * @example
 * ```typescript
 * const role = MessageRoleEnum.USER;
 * ```
 */
export enum MessageRoleEnum {
  /** User message role */
  USER = 'user',
  /** Assistant message role */
  ASSISTANT = 'assistant',
}

/**
 * Message content type
 * 
 * Represents the type of content in a message.
 * - 'text': Text-based message
 * - 'image': Image generation request/response
 * 
 * @example
 * ```typescript
 * const type: MessageType = 'text';
 * ```
 */
export type MessageType = 'text' | 'image';

/**
 * Message type enum for type safety
 * 
 * Provides enum values for message types to ensure type safety
 * and prevent typos in type assignments.
 * 
 * @example
 * ```typescript
 * const type = MessageTypeEnum.TEXT;
 * ```
 */
export enum MessageTypeEnum {
  /** Text message type */
  TEXT = 'text',
  /** Image message type */
  IMAGE = 'image',
}

/**
 * Message interface representing a chat message
 * 
 * This interface defines the structure of a message in the chat system.
 * Messages can be either text-based or image generation requests/responses.
 * 
 * @property {string} id - Unique identifier for the message (UUID)
 * @property {string} created_at - ISO timestamp when the message was created
 * @property {string} chat_id - Foreign key reference to the chat session
 * @property {MessageRole} role - Role of the message sender ('user' or 'assistant')
 * @property {string} content - The text content of the message
 * @property {MessageType} type - Type of message ('text' or 'image')
 * @property {string | null} [image_url] - Optional URL to generated image (for image type messages)
 * 
 * @example
 * ```typescript
 * const message: Message = {
 *   id: '123e4567-e89b-12d3-a456-426614174000',
 *   created_at: '2025-01-01T00:00:00Z',
 *   chat_id: '789e4567-e89b-12d3-a456-426614174000',
 *   role: 'user',
 *   content: 'Hello, how are you?',
 *   type: 'text',
 * };
 * ```
 */
export interface Message {
  id: string;
  created_at: string;
  chat_id: string;
  role: MessageRole;
  content: string;
  type: MessageType;
  image_url?: string | null;
}
