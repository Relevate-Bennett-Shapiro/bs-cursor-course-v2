"use client";

import React from "react";
import type { MessageType } from "@/app/types";
import { MessageTypeEnum } from "@/app/types";

interface ModeToggleProps {
  mode: MessageType;
  onModeChange: (mode: MessageType) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`text-sm font-medium transition-colors cursor-pointer ${
          mode === MessageTypeEnum.TEXT
            ? "text-gray-900 dark:text-white"
            : "text-gray-500 dark:text-gray-400"
        }`}
        onClick={() => onModeChange(MessageTypeEnum.TEXT)}
      >
        Text
      </span>
      <button
        onClick={() => onModeChange(mode === MessageTypeEnum.TEXT ? MessageTypeEnum.IMAGE : MessageTypeEnum.TEXT)}
        className={`relative w-12 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
          mode === MessageTypeEnum.IMAGE
            ? "bg-blue-500"
            : "bg-gray-300 dark:bg-gray-600"
        }`}
        aria-label="Toggle mode"
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
            mode === MessageTypeEnum.IMAGE ? "translate-x-6" : "translate-x-0"
          }`}
        />
      </button>
      <span
        className={`text-sm font-medium transition-colors cursor-pointer ${
          mode === MessageTypeEnum.IMAGE
            ? "text-gray-900 dark:text-white"
            : "text-gray-500 dark:text-gray-400"
        }`}
        onClick={() => onModeChange(MessageTypeEnum.IMAGE)}
      >
        Image
      </span>
    </div>
  );
}
