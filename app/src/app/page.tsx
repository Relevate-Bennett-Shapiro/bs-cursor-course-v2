"use client";

import React, { useState, useEffect } from "react";
import type { Message, MessageType } from "@/app/types";
import { MessageRoleEnum, MessageTypeEnum } from "@/app/types";
import { MessageList } from "@/app/components/MessageList";
import { MessageInput } from "@/app/components/MessageInput";
import { ModeToggle } from "@/app/components/ModeToggle";
import { NewChatButton } from "@/app/components/NewChatButton";
import { saveSession, saveMessage, getMessages } from "@/app/lib/supabase";
import { streamChatText, generateImage, messagesToOpenAIFormat } from "@/app/lib/api";
import { validateMessageInput, validateImagePrompt, validateMessagesArray, sanitizeForDisplay } from "@/app/lib/validation";

export default function ChatDemoPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<MessageType>(MessageTypeEnum.TEXT);
  const [loading, setLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Initialize session on mount
  useEffect(() => {
    async function initSession() {
      try {
        const sessionId = await saveSession();
        setCurrentSessionId(sessionId);
      } catch (error) {
        console.error("Failed to create session:", error);
      }
    }
    initSession();
  }, []);

  const handleSend = async (content: string) => {
    if (!content.trim() || !currentSessionId) return;

    try {
      // Validate input based on mode (content is already sanitized from MessageInput, but validate again for safety)
      const validation = mode === MessageTypeEnum.IMAGE
        ? validateImagePrompt(content)
        : validateMessageInput(content);

      if (!validation.isValid) {
        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          created_at: new Date().toISOString(),
          chat_id: currentSessionId,
          role: MessageRoleEnum.ASSISTANT,
          content: `Validation error: ${validation.errors.join(', ')}`,
          type: MessageTypeEnum.TEXT,
        };
        setMessages((prev) => [...prev, errorMessage]);
        return;
      }

      // Use sanitized content if available
      const sanitizedContent = validation.sanitized || content;

      // Create user message
      const userMessage: Message = {
        id: `user-${Date.now()}`,
        created_at: new Date().toISOString(),
        chat_id: currentSessionId,
        role: MessageRoleEnum.USER,
        content: sanitizedContent,
        type: mode,
      };

      // Save user message to database
      await saveMessage(userMessage);

      // Add user message to UI immediately
      setMessages((prev) => [...prev, userMessage]);
      setLoading(true);

      if (mode === MessageTypeEnum.TEXT) {
        // Handle text chat with streaming
        const allMessages = [...messages, userMessage];
        
        // Validate messages array before sending
        const messagesValidation = validateMessagesArray(allMessages);
        if (!messagesValidation.isValid) {
          const errorMessage: Message = {
            id: `error-${Date.now()}`,
            created_at: new Date().toISOString(),
            chat_id: currentSessionId,
            role: MessageRoleEnum.ASSISTANT,
            content: `Validation error: ${messagesValidation.errors.join(', ')}`,
            type: MessageTypeEnum.TEXT,
          };
          setMessages((prev) => [...prev, errorMessage]);
          setLoading(false);
          return;
        }

        const openAIMessages = messagesToOpenAIFormat(allMessages);

        // Create assistant message placeholder
        let assistantMessageId = `assistant-${Date.now()}`;
        const assistantMessage: Message = {
          id: assistantMessageId,
          created_at: new Date().toISOString(),
          chat_id: currentSessionId,
          role: MessageRoleEnum.ASSISTANT,
          content: "",
          type: MessageTypeEnum.TEXT,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Stream the response
        let fullContent = "";
        await streamChatText(openAIMessages, (chunk: string) => {
          fullContent += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: fullContent }
                : msg
            )
          );
        });

        // Update with final content and save to database
        const finalMessage: Message = {
          ...assistantMessage,
          content: fullContent,
        };
        await saveMessage(finalMessage);
      } else {
        // Handle image generation
        // Validate image prompt (already validated above, but double-check)
        const imageValidation = validateImagePrompt(sanitizedContent);
        if (!imageValidation.isValid) {
          const errorMessage: Message = {
            id: `error-${Date.now()}`,
            created_at: new Date().toISOString(),
            chat_id: currentSessionId,
            role: MessageRoleEnum.ASSISTANT,
            content: `Validation error: ${imageValidation.errors.join(', ')}`,
            type: MessageTypeEnum.TEXT,
          };
          setMessages((prev) => [...prev, errorMessage]);
          setLoading(false);
          return;
        }

        const imageUrl = await generateImage(imageValidation.sanitized || sanitizedContent);
        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          created_at: new Date().toISOString(),
          chat_id: currentSessionId,
          role: MessageRoleEnum.ASSISTANT,
          content: `Generated image for: ${content}`,
          type: MessageTypeEnum.IMAGE,
          image_url: imageUrl,
        };

        await saveMessage(assistantMessage);
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      // Sanitize error message to prevent information disclosure
      const errorMsg = error instanceof Error ? error.message : "Failed to process request";
      const sanitizedError = sanitizeForDisplay(errorMsg);
      
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        created_at: new Date().toISOString(),
        chat_id: currentSessionId!,
        role: MessageRoleEnum.ASSISTANT,
        content: `Error: ${sanitizedError}`,
        type: MessageTypeEnum.TEXT,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = async () => {
    try {
      // Create new session
      const sessionId = await saveSession();
      setCurrentSessionId(sessionId);
      setMessages([]);
      setLoading(false);
    } catch (error) {
      console.error("Failed to create new chat:", error);
    }
  };

  const handleModeChange = (newMode: MessageType) => {
    setMode(newMode);
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900">
      {/* Minimal Header - ChatGPT style */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-2">
          <NewChatButton onClick={handleNewChat} disabled={loading} />
        </div>
        <div style={{ display: 'none' }}>
          <ModeToggle mode={mode} onModeChange={handleModeChange} />
        </div>
      </header>

      {/* Messages Area - ChatGPT style with centered content */}
      <div className="flex-1 overflow-hidden bg-white dark:bg-gray-900">
        <MessageList messages={messages} />
      </div>

      {/* Input Area - ChatGPT style large input */}
      <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <MessageInput
          onSend={handleSend}
          disabled={loading}
          placeholder={
            mode === MessageTypeEnum.IMAGE
              ? "Describe the image you want to generate..."
              : "Ask anything"
          }
          onModeChange={(newMode) => handleModeChange(newMode === "image" ? MessageTypeEnum.IMAGE : MessageTypeEnum.TEXT)}
          currentMode={mode === MessageTypeEnum.IMAGE ? "image" : "text"}
        />
      </div>
    </div>
  );
}
