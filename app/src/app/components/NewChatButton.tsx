"use client";

import React from "react";
import { Plus } from "lucide-react";

interface NewChatButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function NewChatButton({ onClick, disabled = false }: NewChatButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium text-gray-700 dark:text-gray-300"
      aria-label="Start new chat"
    >
      <Plus className="w-4 h-4" />
      <span>New chat</span>
    </button>
  );
}
