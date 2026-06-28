import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";
import Hero from "@/components/Hero";
import TabSwitcher, { type TabKey } from "@/components/TabSwitcher";
import DynamicIsland from "@/components/DynamicIsland";
import TutorialOverlay from "@/components/Tutorial/TutorialOverlay";
import WatermarkRemover from "@/components/WatermarkRemover";
import MiniQueryPanel from "@/components/MiniQuery/MiniQueryPanel";
import ChatWindow from "@/components/DeepSeekChat/ChatWindow";
import GalleryPanel from "@/components/Gallery/GalleryPanel";
import { useTutorialStore } from "@/store/useTutorialStore";
import { TUTORIAL_STEPS } from "@/constants/tutorial";

// 教程步骤 selector → 对应的 Tab
const STEP_TO_TAB: Record<string, TabKey> = {
  "panel-watermark": "watermark",
  "panel-mini": "mini",
  "panel-deepseek": "deepseek",
  "panel-gallery": "gallery",
};

const PANEL_TUTORIAL_KEY: Record<TabKey, string> = {
  watermark: "panel-watermark",
  mini: "panel-mini",
  deepseek: "panel-deepseek",
  gallery: "panel-gallery",
};

export default function Home() {
  const [tab, setTab] = useState<TabKey>("watermark");
  const { active, step } = useTutorialStore();

  // 教程圈选时自动切换到对应 Tab
  useEffect(() => {
    if (!active) return;
    const current = TUTORIAL_STEPS[step];
    if (!current) return;
    const targetTab = STEP_TO_TAB[current.selector];
    if (targetTab && targetTab !== tab) setTab(targetTab);
  }, [active, step, tab]);

  return (
    <div className="min-h-screen relative">
      {/* 背景大气层 */}
      <div className="bg-aura" aria-hidden />
      <div className="bg-grain" aria-hidden />

      <NavBar />
      <DynamicIsland />

      <main className="relative z-10">
        <Hero />

        {/* Tab 切换 */}
        <section className="px-5 flex justify-center -mt-2 mb-8">
          <div className="w-full max-w-[1100px]">
            <div className="rounded-2xl overflow-hidden border border-white/[0.08] bg-gradient-to-b from-white/[0.035] to-white/[0.015] shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_80px_-20px_rgba(255,255,255,0.15)] backdrop-blur-md">
              <TabSwitcher active={tab} onChange={setTab} />

              {/* 内容区 */}
              <div className="p-7">
                <div key={tab} data-tutorial={PANEL_TUTORIAL_KEY[tab]} className="animate-fade-in">
                  {tab === "watermark" && <WatermarkRemover />}
                  {tab === "mini" && <MiniQueryPanel />}
                  {tab === "deepseek" && <ChatWindow />}
                  {tab === "gallery" && <GalleryPanel />}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 页脚 */}
        <footer className="border-t border-white/[0.06] py-8 px-5">
          <div className="max-w-[1100px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-ash-400">
            <div>© 2026 AuraRemove · 融合 Apple · SpaceX · OpenAI 美学</div>
            <div className="flex items-center gap-4">
              <span>仅学习交流使用</span>
              <span className="w-px h-3 bg-white/10" />
              <span>Powered by DeepSeek</span>
            </div>
          </div>
        </footer>
      </main>

      <TutorialOverlay />
    </div>
  );
}
