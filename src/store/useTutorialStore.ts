import { create } from "zustand";

const STORAGE_KEY = "aura_tutorial_done";

interface TutorialState {
  active: boolean;
  step: number;
  skipConfirm: boolean; // 是否显示跳过二次确认
  finished: boolean;
  start: () => void;
  next: () => void;
  prev: () => void;
  requestSkip: () => void;
  cancelSkip: () => void;
  confirmSkip: () => void;
  finish: () => void;
  reset: () => void;
}

function loadFinished(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveFinished() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* ignore */
  }
}

export const useTutorialStore = create<TutorialState>((set, get) => ({
  active: false,
  step: 0,
  skipConfirm: false,
  finished: loadFinished(),
  start: () => set({ active: true, step: 0, skipConfirm: false }),
  next: () => {
    const { step } = get();
    set({ step: step + 1, skipConfirm: false });
  },
  prev: () => {
    const { step } = get();
    set({ step: Math.max(0, step - 1), skipConfirm: false });
  },
  requestSkip: () => set({ skipConfirm: true }),
  cancelSkip: () => set({ skipConfirm: false }),
  confirmSkip: () => {
    saveFinished();
    set({ active: false, skipConfirm: false, finished: true });
  },
  finish: () => {
    saveFinished();
    set({ active: false, skipConfirm: false, finished: true });
  },
  reset: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    set({ active: false, step: 0, skipConfirm: false, finished: false });
  },
}));
