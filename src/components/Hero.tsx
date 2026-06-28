import { Eraser, Search, Bot } from "lucide-react";

export default function Hero() {
  return (
    <section id="workspace" data-tutorial="hero" className="px-7 pt-28 pb-14 text-center relative scroll-mt-20">
      <div
        className="animate-rise inline-flex items-center gap-2 h-7 px-3.5 rounded-pill border border-white/[0.08] bg-white/[0.025] text-[12.5px] text-ash-400 mb-7"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-ok shadow-[0_0_8px_#10b981] animate-pulse-dot" />
        免费 · 免安装 · 浏览器内本地处理
      </div>

      <h1
        className="animate-rise font-display font-normal text-[clamp(48px,8vw,92px)] leading-[1.02] tracking-[-0.03em] mb-5"
        style={{ animationDelay: "0.05s" }}
      >
        <span className="text-grad">让水印，</span>
        <em className="italic">悄无声息地消失。</em>
      </h1>

      <p
        className="animate-rise text-[clamp(16px,1.6vw,19px)] text-ash-400 max-w-[560px] mx-auto mb-9 leading-[1.55]"
        style={{ animationDelay: "0.15s" }}
      >
        上传图片或视频，或粘贴一个链接。集成《迷你世界》玩家主页查询与
        DeepSeek 智能生成 Minecraft 指令，一站式搞定。
      </p>

      <div
        className="animate-rise flex items-center justify-center gap-5 text-ash-500 text-[12px]"
        style={{ animationDelay: "0.25s" }}
      >
        <span className="flex items-center gap-1.5">
          <Eraser className="w-3.5 h-3.5" strokeWidth={1.6} /> 去水印
        </span>
        <span className="w-px h-3 bg-white/10" />
        <span className="flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5" strokeWidth={1.6} /> 迷你世界
        </span>
        <span className="w-px h-3 bg-white/10" />
        <span className="flex items-center gap-1.5">
          <Bot className="w-3.5 h-3.5" strokeWidth={1.6} /> DeepSeek MC
        </span>
      </div>
    </section>
  );
}
