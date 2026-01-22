"use client";

import React from "react";
import type { Message } from "@/app/types";
import Image from "next/image";
import { sanitizeForDisplay, validateUrl } from "@/app/lib/validation";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  
  // Sanitize content for safe display
  const sanitizedContent = sanitizeForDisplay(message.content);

  return (
    <div className="flex w-full justify-center mb-6">
      <div className="w-full max-w-3xl px-4">
        <div className="flex gap-4">
          {/* Avatar/Icon area - ChatGPT style */}
          <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700">
            {isUser ? (
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">U</span>
            ) : (
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">AI</span>
            )}
          </div>
          
          {/* Message content - ChatGPT style */}
          <div className="flex-1">
            {message.type === "image" && message.image_url ? (
              <div className="space-y-3">
                {/* Validate image URL before rendering */}
                {validateUrl(message.image_url) ? (
                  <div className="relative w-full max-w-2xl aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    <Image
                      src={message.image_url}
                      alt={sanitizedContent || "Generated image"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 800px"
                    />
                  </div>
                ) : (
                  <div className="p-4 border border-red-300 dark:border-red-700 rounded-lg bg-red-50 dark:bg-red-900/20">
                    <p className="text-red-600 dark:text-red-400 text-sm">
                      Invalid image URL
                    </p>
                  </div>
                )}
                {message.content && (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 leading-relaxed">
                      {sanitizedContent}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 leading-relaxed">
                  {sanitizedContent}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
