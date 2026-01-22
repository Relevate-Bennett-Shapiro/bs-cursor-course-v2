/**
 * ChatSession interface representing a chat conversation session
 * 
 * This interface defines the structure of a chat session, which groups
 * related messages together in a conversation.
 * 
 * @property {string} id - Unique identifier for the session (UUID)
 * @property {string} created_at - ISO timestamp when the session was created
 * @property {string} updated_at - ISO timestamp when the session was last updated
 * @property {string | null} [title] - Optional title for the session, typically derived from the first message
 * 
 * @example
 * ```typescript
 * const session: ChatSession = {
 *   id: '123e4567-e89b-12d3-a456-426614174000',
 *   created_at: '2025-01-01T00:00:00Z',
 *   updated_at: '2025-01-01T01:00:00Z',
 *   title: 'New Conversation',
 * };
 * ```
 */
export interface ChatSession {
  id: string;
  created_at: string;
  updated_at: string;
  title?: string | null;
}
