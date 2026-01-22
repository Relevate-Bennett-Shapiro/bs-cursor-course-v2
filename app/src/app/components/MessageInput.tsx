"use client";

import React, { useState, KeyboardEvent, useRef, useEffect } from "react";
import { Send, Paperclip, Globe, BookOpen, Image as ImageIcon, Mic } from "lucide-react";
import { validateMessageInput, validateImagePrompt, VALIDATION_LIMITS } from "@/app/lib/validation";

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  onModeChange?: (mode: "text" | "image") => void;
  currentMode?: "text" | "image";
}

export function MessageInput({
  onSend,
  disabled = false,
  placeholder = "Type your message...",
  onModeChange,
  currentMode = "text",
}: MessageInputProps) {
  const [input, setInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      // Reset to minimum height first
      textarea.style.height = "52px";
      // Calculate scroll height and set new height if content is larger
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 200;
      if (scrollHeight > 52) {
        const newHeight = Math.min(scrollHeight, maxHeight);
        textarea.style.height = `${newHeight}px`;
        // Only show scrollbar if content exceeds max height
        textarea.style.overflowY = scrollHeight > maxHeight ? "auto" : "hidden";
        // Update parent container height
        const container = textarea.parentElement;
        if (container) {
          container.style.height = `${newHeight}px`;
        }
      } else {
        textarea.style.height = "52px";
        textarea.style.overflowY = "hidden";
        // Reset parent container height
        const container = textarea.parentElement;
        if (container) {
          container.style.height = "52px";
        }
      }
    }
  }, [input]);

  const handleSend = () => {
    if (!input.trim() || disabled) {
      return;
    }

    // Validate input based on mode
    const validation = currentMode === "image" 
      ? validateImagePrompt(input)
      : validateMessageInput(input);

    if (!validation.isValid) {
      setValidationError(validation.errors[0] || "Invalid input");
      return;
    }

    // Clear validation error
    setValidationError(null);

    // Send sanitized input
    if (validation.sanitized) {
      onSend(validation.sanitized);
    } else {
      onSend(input.trim());
    }

    setInput("");
    // Reset textarea and container height
    if (textareaRef.current) {
      textareaRef.current.style.height = "52px";
      const container = textareaRef.current.parentElement;
      if (container) {
        container.style.height = "52px";
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Clear validation error when input changes
  useEffect(() => {
    if (validationError) {
      setValidationError(null);
    }
  }, [input]);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-4">
      {/* Input field with Create Image button - ChatGPT style */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onModeChange?.(currentMode === "image" ? "text" : "image")}
          className={`flex items-center justify-center gap-2 px-4 border rounded-2xl transition-colors text-sm font-medium whitespace-nowrap flex-shrink-0 ${
            currentMode === "image"
              ? "bg-blue-500 border-blue-500 text-white hover:bg-blue-600"
              : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          }`}
          style={{
            height: "52px",
            boxSizing: "border-box",
          }}
          aria-label="Create image"
        >
          <ImageIcon className="w-4 h-4" />
          <span>Create Image</span>
        </button>
        <div className="flex-1 relative" style={{ height: "52px" }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            maxLength={currentMode === "image" ? VALIDATION_LIMITS.IMAGE_PROMPT_MAX_LENGTH : VALIDATION_LIMITS.TEXT_MESSAGE_MAX_LENGTH}
            className={`w-full h-full px-4 pr-12 border rounded-2xl resize-none focus:outline-none focus:ring-2 focus:border-transparent bg-white dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 disabled:opacity-50 disabled:cursor-not-allowed text-base ${
              validationError 
                ? "border-red-500 focus:ring-red-400 dark:border-red-500" 
                : "border-gray-300 dark:border-gray-600 focus:ring-gray-400"
            }`}
            style={{
              boxSizing: "border-box",
              paddingTop: "14px",
              paddingBottom: "14px",
              lineHeight: "1.5",
            }}
            aria-invalid={!!validationError}
            aria-describedby={validationError ? "input-error" : undefined}
          />
          <button
            onClick={handleSend}
            disabled={disabled || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        {validationError && (
          <div id="input-error" className="mt-2 text-sm text-red-600 dark:text-red-400 px-4">
            {validationError}
          </div>
        )}
      </div>
    </div>
  );
}
