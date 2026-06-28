import { useEffect } from "react";
import { Check, AlertCircle, Loader2, X } from "lucide-react";
import { useIslandStore } from "@/store/useIslandStore";

export default function DynamicIsland() {
  const { visible, status, progress, text, hide } = useIslandStore();

  // 完成或错误 3 秒后自动收起
  useEffect(() => {
    if (status === "done" || status === "error") {
      const t = setTimeout(() => hide(), 3000);
      return () => clearTimeout(t);
    }
  }, [status, hide]);

  if (!visible) return null;

  const expanded = status !== "idle";

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div
        data-tutorial="dynamic-island"
        className="island-spring pointer-events-auto flex items-center gap-3 h-9 pl-3 pr-3 rounded-full bg-black border border-white/10 shadow-[0_8px_40px_rgba(0,0,0,0.6)]"
        style={{
          minWidth: expanded ? 260 : 0,
          maxWidth: 460,
        }}
      >
        {/* 状态图标 */}
        <span className="flex-shrink-0">
          {status === "working" && (
            <Loader2 className="w-4 h-4 text-spacex animate-spin" />
          )}
          {status === "done" && (
            <span className="w-4 h-4 rounded-full bg-openai flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-black" strokeWidth={3} />
            </span>
          )}
          {status === "error" && (
            <AlertCircle className="w-4 h-4 text-red-500" />
          )}
        </span>

        {/* 文字 + 进度 */}
        <div className="flex-1 min-w-0">
          <div className="text-[12px] text-white truncate leading-tight">
            {text}
          </div>
          {status === "working" && (
            <div className="mt-1 h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-spacex to-openai transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>

        {/* 百分比 */}
        {status === "working" && (
          <span className="text-[11px] tabular-nums text-ash-300 flex-shrink-0">
            {Math.round(progress)}%
          </span>
        )}

        {/* 关闭按钮（完成/错误态） */}
        {(status === "done" || status === "error") && (
          <button
            onClick={hide}
            className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-ash-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
