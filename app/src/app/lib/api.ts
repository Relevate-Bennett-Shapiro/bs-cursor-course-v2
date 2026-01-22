import { supabase } from './supabase';
import type { Message, MessageType } from '@/app/types';
import { MessageRoleEnum } from '@/app/types';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Call the chat-text Edge Function with streaming support
 * @param messages Array of chat messages
 * @param onChunk Callback for each chunk of the streaming response
 * @returns Promise that resolves when streaming is complete
 */
export async function streamChatText(
  messages: ChatMessage[],
  onChunk: (chunk: string) => void
): Promise<string> {
  // Use Next.js API route as proxy for streaming
  const response = await fetch('/api/chat-stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to call chat-text function: ${error}`);
  }

  if (!response.body) {
    throw new Error('No response body from chat-text function');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullResponse = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();
          if (data === '[DONE]') {
            continue;
          }

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullResponse += delta;
              onChunk(delta);
            }
          } catch (e) {
            // Skip invalid JSON lines
            continue;
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return fullResponse;
}

/**
 * Call the chat-image Edge Function to generate an image
 * @param prompt The image generation prompt
 * @returns The generated image URL
 */
export async function generateImage(prompt: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('chat-image', {
    body: { prompt },
  });

  if (error) {
    throw new Error(`Failed to call chat-image function: ${error.message}`);
  }

  if (!data.image_url) {
    throw new Error('No image URL in response');
  }

  return data.image_url;
}

/**
 * Convert messages to OpenAI format
 * @param messages Array of Message objects
 * @returns Array of ChatMessage objects for OpenAI API
 */
export function messagesToOpenAIFormat(messages: Message[]): ChatMessage[] {
  return messages
    .filter((msg) => msg.type === 'text')
    .map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
}
