import { Sparkles, GraduationCap, RotateCcw } from "lucide-react";
import { useTutorialStore } from "@/store/useTutorialStore";

export default function NavBar() {
  const { start, reset, finished } = useTutorialStore();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[rgba(10,10,11,0.6)] border-b border-transparent transition-colors">
      <div className="max-w-[1180px] mx-auto px-7 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2.5">
          <span className="w-[26px] h-[26px] rounded-[7px] bg-gradient-to-br from-white to-[#6b6b73] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_12px_rgba(0,0,0,0.4)] grid place-items-center font-display italic text-[16px] text-[#0a0a0b]">
            A
          </span>
          <span className="text-[15px] font-medium tracking-tight">
            Aura<em className="font-display not-italic italic font-normal">Remove</em>
          </span>
        </a>

        <div className="flex items-center gap-1">
          <button
            onClick={start}
            className="group flex items-center gap-1.5 h-8 px-3.5 rounded-pill text-[13.5px] text-ash-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <GraduationCap className="w-4 h-4" strokeWidth={1.6} />
            <span className="hidden sm:inline">新手教程</span>
          </button>
          {finished && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 h-8 px-3 rounded-pill text-[13px] text-ash-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              title="重置教程"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <a
            href="#workspace"
            className="ml-1 flex items-center gap-1.5 h-9 px-4 rounded-pill bg-white text-[#0a0a0b] text-[13.5px] font-medium hover:-translate-y-px hover:shadow-[0_8px_24px_-8px_rgba(255,255,255,0.4)] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} />
            开始使用
          </a>
        </div>
      </div>
    </header>
  );
}
