import { create } from "zustand";
import type { ChatMessage } from "@/services/deepseekApi";

interface ChatState {
  messages: ChatMessage[];
  streaming: boolean;
  appendUser: (content: string) => void;
  startAssistant: () => void;
  appendAssistant: (delta: string) => void;
  finishAssistant: () => void;
  clear: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  streaming: false,
  appendUser: (content) =>
    set((s) => ({ messages: [...s.messages, { role: "user", content }] })),
  startAssistant: () =>
    set((s) => ({
      streaming: true,
      messages: [...s.messages, { role: "assistant", content: "" }],
    })),
  appendAssistant: (delta) =>
    set((s) => {
      const msgs = [...s.messages];
      const last = msgs[msgs.length - 1];
      if (last && last.role === "assistant") {
        last.content += delta;
      }
      return { messages: msgs };
    }),
  finishAssistant: () => set({ streaming: false }),
  clear: () => set({ messages: [], streaming: false }),
}));
