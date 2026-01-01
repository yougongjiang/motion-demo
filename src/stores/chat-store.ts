import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from 'nanoid';
import type { ChatMessage } from '@/types/ai';

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}

interface ChatActions {
  addUserMessage: (content: string) => string;
  addAssistantMessage: (content: string) => string;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState & ChatActions>()(
  immer((set) => ({
    messages: [],
    isLoading: false,
    error: null,

    addUserMessage: (content) => {
      const id = nanoid();
      set((state) => {
        state.messages.push({
          id,
          role: 'user',
          content,
          timestamp: Date.now(),
        });
      });
      return id;
    },

    addAssistantMessage: (content) => {
      const id = nanoid();
      set((state) => {
        state.messages.push({
          id,
          role: 'assistant',
          content,
          timestamp: Date.now(),
        });
      });
      return id;
    },

    updateMessage: (id, updates) => {
      set((state) => {
        const message = state.messages.find((m) => m.id === id);
        if (message) {
          Object.assign(message, updates);
        }
      });
    },

    setLoading: (isLoading) => {
      set((state) => {
        state.isLoading = isLoading;
      });
    },

    setError: (error) => {
      set((state) => {
        state.error = error;
      });
    },

    clearMessages: () => {
      set((state) => {
        state.messages = [];
        state.error = null;
      });
    },
  }))
);


