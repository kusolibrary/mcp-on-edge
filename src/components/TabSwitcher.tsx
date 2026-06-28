import { useEffect, useRef, useState } from "react";
import { Eraser, Search, Bot, Image as ImageIcon } from "lucide-react";

export type TabKey = "watermark" | "mini" | "deepseek" | "gallery";

interface Props {
  active: TabKey;
  onChange: (key: TabKey) => void;
}

const TABS: { key: TabKey; label: string; sub: string; icon: typeof Eraser }[] = [
  { key: "watermark", label: "去水印", sub: "Unmark", icon: Eraser },
  { key: "mini", label: "迷你世界", sub: "Mini World", icon: Search },
  { key: "deepseek", label: "DeepSeek MC", sub: "AI Commands", icon: Bot },
  { key: "gallery", label: "图片展示", sub: "Gallery", icon: ImageIcon },
];

export default function TabSwitcher({ active, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const btn = container.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!btn) return;
    setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [active]);

  useEffect(() => {
    const handler = () => {
      const container = containerRef.current;
      if (!container) return;
      const btn = container.querySelector<HTMLElement>(`[data-tab="${active}"]`);
      if (!btn) return;
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [active]);

  return (
    <div
      data-tutorial="tab-switcher"
      ref={containerRef}
      className="relative flex gap-1 p-2 bg-black/20 border-b border-white/[0.08]"
    >
      <div
        className="absolute top-2 bottom-2 bg-white/[0.06] border border-white/[0.08] rounded-xl transition-all duration-500 ease-ease"
        style={{ left: indicator.left, width: indicator.width }}
      />
      {TABS.map(({ key, label, sub, icon: Icon }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            data-tab={key}
            onClick={() => onChange(key)}
            className={`relative z-10 flex-1 flex items-center justify-center gap-2 h-11 rounded-xl text-[14px] font-medium transition-colors duration-300 ${
              isActive ? "text-white" : "text-ash-400 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" strokeWidth={1.6} />
            <span className="flex flex-col items-start leading-tight">
              <span>{label}</span>
              <span className="font-mono text-[10px] text-ash-500 -mt-0.5">
                {sub}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
