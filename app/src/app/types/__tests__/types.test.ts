/**
 * Type safety validation tests
 * 
 * This file validates that all type definitions work correctly
 * and TypeScript enforces type constraints.
 */

import type { Message, MessageRole, MessageType, ChatSession } from '../index';
import { MessageRoleEnum, MessageTypeEnum } from '../index';

// Test Message type
const validMessage: Message = {
  id: '123',
  created_at: '2025-01-01T00:00:00Z',
  chat_id: '456',
  role: 'user',
  content: 'Test message',
  type: 'text',
};

// Test Message with optional image_url
const messageWithImage: Message = {
  id: '123',
  created_at: '2025-01-01T00:00:00Z',
  chat_id: '456',
  role: 'assistant',
  content: 'Image message',
  type: 'image',
  image_url: 'https://example.com/image.png',
};

// Test ChatSession type
const validSession: ChatSession = {
  id: '789',
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
  title: 'Test Session',
};

// Test ChatSession without optional title
const sessionWithoutTitle: ChatSession = {
  id: '789',
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

// Test enum values
const userRole: MessageRole = MessageRoleEnum.USER;
const assistantRole: MessageRole = MessageRoleEnum.ASSISTANT;
const textType: MessageType = MessageTypeEnum.TEXT;
const imageType: MessageType = MessageTypeEnum.IMAGE;

// Type validation - these should compile without errors
export const typeTests = {
  validMessage,
  messageWithImage,
  validSession,
  sessionWithoutTitle,
  userRole,
  assistantRole,
  textType,
  imageType,
};
