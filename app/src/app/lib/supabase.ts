import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import type { Message, ChatSession } from '@/app/types';

// Validate environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error(
    'Missing environment variable: NEXT_PUBLIC_SUPABASE_URL. Please add it to your .env.local file.'
  );
}

if (!supabaseAnonKey) {
  throw new Error(
    'Missing environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY. Please add it to your .env.local file.'
  );
}

// Create and export the Supabase client with TypeScript types
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

/**
 * Create a new chat session
 * @param title Optional title for the chat session
 * @returns The created session ID
 */
export async function saveSession(title?: string): Promise<string> {
  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ title: title || null })
    .select('id')
    .single();

  if (error) {
    throw new Error(`Failed to create session: ${error.message}`);
  }

  return data.id;
}

/**
 * Save a message to the database
 * @param message The message to save
 * @returns The created message ID
 */
export async function saveMessage(message: Omit<Message, 'id' | 'created_at'>): Promise<string> {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      chat_id: message.chat_id,
      role: message.role,
      content: message.content,
      type: message.type,
      image_url: message.image_url || null,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(`Failed to save message: ${error.message}`);
  }

  return data.id;
}

/**
 * Retrieve all messages for a chat session
 * @param chatId The session ID
 * @returns Array of messages ordered by creation time
 */
export async function getMessages(chatId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Failed to retrieve messages: ${error.message}`);
  }

  return (data || []).map((msg) => ({
    id: msg.id,
    created_at: msg.created_at || new Date().toISOString(),
    chat_id: msg.chat_id || chatId,
    role: (msg.role as Message['role']) || 'user',
    content: msg.content,
    type: (msg.type as Message['type']) || 'text',
    image_url: msg.image_url || null,
  }));
}

/**
 * Get a chat session by ID
 * @param sessionId The session ID
 * @returns The chat session or null if not found
 */
export async function getSession(sessionId: string): Promise<ChatSession | null> {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // Not found
      return null;
    }
    throw new Error(`Failed to retrieve session: ${error.message}`);
  }

  return {
    id: data.id,
    created_at: data.created_at,
    updated_at: data.updated_at,
    title: data.title || null,
  };
}
