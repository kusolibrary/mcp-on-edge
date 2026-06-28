import { useEffect, useRef, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  GraduationCap,
} from "lucide-react";
import { TUTORIAL_STEPS, type TutorialStep } from "@/constants/tutorial";
import { useTutorialStore } from "@/store/useTutorialStore";

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PADDING = 10; // 高亮框外扩边距
const GAP = 14; // 卡片与高亮框的间距

export default function TutorialOverlay() {
  const {
    active,
    step,
    skipConfirm,
    next,
    prev,
    requestSkip,
    cancelSkip,
    confirmSkip,
    finish,
  } = useTutorialStore();
  const [box, setBox] = useState<Box | null>(null);
  const [cardPos, setCardPos] = useState<{
    top: number;
    left: number;
    side: "top" | "bottom" | "left" | "right";
  } | null>(null);
  const rafRef = useRef<number>(0);
  // 记录每个步骤是否已滚动过，避免重复滚动
  const lastScrolledRef = useRef<Set<string>>(new Set());

  const currentStep: TutorialStep | undefined = TUTORIAL_STEPS[step];
  const isLast = step >= TUTORIAL_STEPS.length - 1;

  // 跟踪目标元素位置并计算卡片位置
  useEffect(() => {
    if (!active || !currentStep) return;

    const measure = () => {
      const el = document.querySelector<HTMLElement>(
        `[data-tutorial="${currentStep.selector}"]`
      );
      if (!el) {
        // DOM 尚未就绪（如 Tab 切换中），保留上一次的 box，避免教程闪烁消失
        return;
      }
      // 仅首次进入此步骤时滚动，避免反复滚动打断用户
      if (!lastScrolledRef.current.has(currentStep.id)) {
        lastScrolledRef.current.add(currentStep.id);
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      }

      const r = el.getBoundingClientRect();
      const newBox: Box = {
        top: r.top + window.scrollY - PADDING,
        left: r.left + window.scrollX - PADDING,
        width: r.width + PADDING * 2,
        height: r.height + PADDING * 2,
      };
      setBox(newBox);

      // 计算卡片放置位置（优先 placement，空间不足则切换）
      const cardW = 320;
      const cardH = 200; // 估算
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const elTop = r.top;
      const elBottom = r.bottom;
      const elLeft = r.left;
      const elRight = r.right;

      let side: "top" | "bottom" | "left" | "right" = "bottom";
      const pref = currentStep.placement;
      if (pref === "bottom" && elBottom + GAP + cardH < vh) side = "bottom";
      else if (pref === "top" && elTop - GAP - cardH > 0) side = "top";
      else if (pref === "right" && elRight + GAP + cardW < vw) side = "right";
      else if (pref === "left" && elLeft - GAP - cardW > 0) side = "left";
      // 自动 fallback
      else if (elBottom + GAP + cardH < vh) side = "bottom";
      else if (elTop - GAP - cardH > 0) side = "top";
      else if (elRight + GAP + cardW < vw) side = "right";
      else side = "left";

      let top = 0;
      let left = 0;
      if (side === "bottom") {
        top = newBox.top + newBox.height + GAP;
        left = newBox.left + newBox.width / 2 - cardW / 2;
      } else if (side === "top") {
        top = newBox.top - cardH - GAP;
        left = newBox.left + newBox.width / 2 - cardW / 2;
      } else if (side === "right") {
        top = newBox.top + newBox.height / 2 - cardH / 2;
        left = newBox.left + newBox.width + GAP;
      } else {
        top = newBox.top + newBox.height / 2 - cardH / 2;
        left = newBox.left - cardW - GAP;
      }

      // 边界保护
      left = Math.max(12, Math.min(vw - cardW - 12, left));
      top = Math.max(12, Math.min(vh + window.scrollY - cardH - 12, top));

      setCardPos({ top, left, side });
    };

    measure();
    const interval = setInterval(measure, 300);
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);

    return () => {
      clearInterval(interval);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [active, step, currentStep]);

  // 教程重新启动时清空滚动记录
  useEffect(() => {
    if (active) lastScrolledRef.current = new Set();
  }, [active]);

  // 不再锁定背景滚动，让用户能跟随高亮
  useEffect(() => {
    if (!active) return;
    rafRef.current = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-tutorial="${currentStep?.selector}"]`
      );
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, step, currentStep]);

  if (!active || !currentStep || !box || !cardPos) return null;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {/* 圈选高亮 - 仅用 4 块半透明遮罩镂空，非全黑 */}
      <div
        className="absolute bg-black/55 backdrop-blur-[2px]"
        style={{ top: 0, left: 0, right: 0, height: box.top }}
      />
      <div
        className="absolute bg-black/55 backdrop-blur-[2px]"
        style={{
          top: box.top,
          left: 0,
          width: box.left,
          height: box.height,
        }}
      />
      <div
        className="absolute bg-black/55 backdrop-blur-[2px]"
        style={{
          top: box.top,
          left: box.left + box.width,
          right: 0,
          height: box.height,
        }}
      />
      <div
        className="absolute bg-black/55 backdrop-blur-[2px]"
        style={{
          top: box.top + box.height,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      />

      {/* 高亮描边框 */}
      <div
        className="spotlight-transition absolute rounded-xl border-2 border-spacex pointer-events-none"
        style={{
          top: box.top,
          left: box.left,
          width: box.width,
          height: box.height,
          boxShadow:
            "0 0 0 2px rgba(0,102,255,0.3), 0 0 24px rgba(0,102,255,0.4)",
        }}
      />

      {/* 小提示卡片 - 紧贴高亮元素 */}
      <div
        className="absolute pointer-events-auto w-[320px] animate-fade-up"
        style={{ top: cardPos.top, left: cardPos.left }}
      >
        <div className="relative rounded-2xl bg-gradient-to-b from-ash-700 to-ash-800 border border-spacex/30 shadow-[0_12px_40px_rgba(0,0,0,0.6)] overflow-hidden">
          {/* 顶部细色带 */}
          <div className="h-0.5 bg-gradient-to-r from-spacex to-openai" />

          <div className="p-4">
            {/* 头部：步骤 + 关闭 */}
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-spacex font-medium">
                <GraduationCap className="w-3 h-3" />
                {step + 1} / {TUTORIAL_STEPS.length}
              </div>
              <button
                onClick={requestSkip}
                className="w-6 h-6 rounded-full flex items-center justify-center text-ash-300 hover:text-white hover:bg-white/10 transition-colors"
                title="跳过"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 标题 */}
            <h3 className="text-[15px] font-semibold text-white mb-1.5 tracking-tight leading-snug">
              {currentStep.title}
            </h3>

            {/* 描述 */}
            <p className="text-[12px] text-ash-100 leading-relaxed mb-3.5">
              {currentStep.description}
            </p>

            {/* 进度点 */}
            <div className="flex items-center gap-1 mb-3.5">
              {TUTORIAL_STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === step
                      ? "w-6 bg-spacex"
                      : i < step
                      ? "w-1.5 bg-openai"
                      : "w-1.5 bg-white/20"
                  }`}
                />
              ))}
            </div>

            {/* 按钮区 */}
            <div className="flex items-center justify-between">
              <button
                onClick={prev}
                disabled={step === 0}
                className="flex items-center gap-1 h-7 px-2.5 rounded-full text-[11px] text-ash-200 hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3 h-3" />
                上一步
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={requestSkip}
                  className="h-7 px-2.5 rounded-full text-[11px] text-ash-300 hover:text-white transition-colors"
                >
                  跳过
                </button>
                {isLast ? (
                  <button
                    onClick={finish}
                    className="h-7 px-3.5 rounded-full bg-white text-black text-[11px] font-medium flex items-center gap-1 hover:bg-ash-100 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                    完成
                  </button>
                ) : (
                  <button
                    onClick={next}
                    className="h-7 px-3.5 rounded-full bg-white text-black text-[11px] font-medium flex items-center gap-1 hover:bg-ash-100 transition-colors"
                  >
                    下一步
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 小箭头指向高亮元素 */}
          <Arrow side={cardPos.side} />
        </div>
      </div>

      {/* 跳过二次确认 - 小弹窗 */}
      {skipConfirm && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in px-5 pointer-events-auto">
          <div className="w-full max-w-[320px] rounded-2xl bg-ash-700 border border-white/10 p-5 shadow-2xl animate-fade-up">
            <h4 className="text-[15px] font-semibold text-white mb-1.5">
              确认跳过教程？
            </h4>
            <p className="text-[12px] text-ash-200 leading-relaxed mb-4">
              跳过代表你是老手，不需要新手动画。后续可在顶部导航随时重新启动教程。
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={cancelSkip}
                className="flex-1 h-9 rounded-full border border-white/12 text-white text-[12px] font-medium hover:bg-white/[0.06] transition-colors"
              >
                继续学习
              </button>
              <button
                onClick={confirmSkip}
                className="flex-1 h-9 rounded-full bg-white text-black text-[12px] font-medium hover:bg-ash-100 transition-colors"
              >
                确认跳过
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** 卡片指向高亮元素的小箭头 */
function Arrow({ side }: { side: "top" | "bottom" | "left" | "right" }) {
  const base =
    "absolute w-3 h-3 bg-ash-700 border-spacex/30 rotate-45";
  if (side === "bottom") {
    // 卡片在下方，箭头朝上
    return (
      <span
        className={`${base} border-t border-l -top-1.5 left-1/2 -translate-x-1/2`}
      />
    );
  }
  if (side === "top") {
    return (
      <span
        className={`${base} border-b border-r -bottom-1.5 left-1/2 -translate-x-1/2`}
      />
    );
  }
  if (side === "right") {
    return (
      <span
        className={`${base} border-l border-b -left-1.5 top-1/2 -translate-y-1/2`}
      />
    );
  }
  return (
    <span
      className={`${base} border-r border-t -right-1.5 top-1/2 -translate-y-1/2`}
    />
  );
}
