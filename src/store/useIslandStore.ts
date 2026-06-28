import { create } from "zustand";

export type IslandStatus = "idle" | "working" | "done" | "error";

interface IslandState {
  visible: boolean;
  status: IslandStatus;
  progress: number; // 0-100
  text: string;
  show: (text?: string) => void;
  update: (progress: number, text?: string) => void;
  done: (text?: string) => void;
  error: (text?: string) => void;
  hide: () => void;
}

export const useIslandStore = create<IslandState>((set) => ({
  visible: false,
  status: "idle",
  progress: 0,
  text: "",
  show: (text = "准备中…") =>
    set({ visible: true, status: "working", progress: 5, text }),
  update: (progress, text) =>
    set((s) => ({
      visible: true,
      status: "working",
      progress: Math.min(99, Math.max(0, progress)),
      text: text ?? s.text,
    })),
  done: (text = "完成") =>
    set({ status: "done", progress: 100, text, visible: true }),
  error: (text = "出错了") =>
    set({ status: "error", progress: 100, text, visible: true }),
  hide: () => set({ visible: false, status: "idle", progress: 0, text: "" }),
}));
