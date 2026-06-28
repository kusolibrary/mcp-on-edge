import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUp, Square } from "lucide-react";

interface Props {
  onSend: (text: string) => void;
  onStop: () => void;
  streaming: boolean;
}

const SUGGESTIONS = [
  "给我一把附魔锋利 X 的钻石剑",
  "生成一只血量 100 的僵尸",
  "传送指令：去主世界出生点",
  "清空背包所有物品",
];

export default function ChatInput({ onSend, onStop, streaming }: Props) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // 自动高度
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [value]);

  const send = () => {
    const text = value.trim();
    if (!text || streaming) return;
    onSend(text);
    setValue("");
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="space-y-2.5">
      {!streaming && value.length === 0 && (
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setValue(s)}
              className="h-7 px-3 rounded-full text-[11px] text-ash-200 bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2 p-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] focus-within:border-openai/50 transition-colors">
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          rows={1}
          placeholder="描述你想要的 Minecraft 指令，例如：给我一把无限耐久的钻石剑"
          className="flex-1 bg-transparent outline-none resize-none px-2 py-2 text-[13px] text-white placeholder:text-ash-400 max-h-40"
        />
        {streaming ? (
          <button
            onClick={onStop}
            className="w-9 h-9 rounded-xl bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
            title="停止生成"
          >
            <Square className="w-3.5 h-3.5" fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={send}
            disabled={!value.trim()}
            className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center hover:bg-ash-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="发送"
          >
            <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
          </button>
        )}
      </div>
      <p className="text-[10px] text-ash-400 px-1">
        DeepSeek 可能产生错误指令，请在游戏中验证。Enter 发送，Shift+Enter 换行。
      </p>
    </div>
  );
}
