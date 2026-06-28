import { useEffect, useRef, useState } from "react";
import { Bot, Trash2, KeyRound, X, ExternalLink } from "lucide-react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { useChatStore } from "@/store/useChatStore";
import { streamDeepSeek, getApiKey, saveApiKey } from "@/services/deepseekApi";
import { useIslandStore } from "@/store/useIslandStore";

export default function ChatWindow() {
  const {
    messages,
    streaming,
    appendUser,
    startAssistant,
    appendAssistant,
    finishAssistant,
    clear,
  } = useChatStore();
  const island = useIslandStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<boolean>(false);
  const [hasKey, setHasKey] = useState<boolean>(getApiKey().length > 0);
  const [showKeyDialog, setShowKeyDialog] = useState(false);
  const [keyInput, setKeyInput] = useState("");

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!hasKey) {
      setShowKeyDialog(true);
      return;
    }
    appendUser(text);
    startAssistant();
    island.show("DeepSeek 生成中…");
    abortRef.current = false;

    try {
      const history = useChatStore
        .getState()
        .messages.filter((m) => m.content.length > 0)
        .slice(0, -1);

      let lastTick = Date.now();
      await streamDeepSeek(history, (delta) => {
        if (abortRef.current) return;
        appendAssistant(delta);
        const now = Date.now();
        if (now - lastTick > 200) {
          island.update(Math.min(95, 30 + Math.random() * 60), "生成中…");
          lastTick = now;
        }
      });

      if (abortRef.current) island.done("已停止");
      else island.done("生成完成");
    } catch (e) {
      appendAssistant(`\n\n> 调用失败：${(e as Error).message}`);
      island.error("生成失败");
    } finally {
      finishAssistant();
    }
  };

  const handleStop = () => {
    abortRef.current = true;
    finishAssistant();
  };

  const handleSaveKey = () => {
    const k = keyInput.trim();
    if (!k) return;
    saveApiKey(k);
    setHasKey(true);
    setShowKeyDialog(false);
    setKeyInput("");
    island.done("API Key 已保存");
  };

  const handleClearKey = () => {
    saveApiKey("");
    setHasKey(false);
    island.done("API Key 已清除");
  };

  return (
    <div className="flex flex-col h-[600px] rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-12 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-gradient-to-br from-spacex to-openai flex items-center justify-center">
            <Bot className="w-3.5 h-3.5 text-white" />
          </span>
          <div>
            <div className="text-[13px] font-medium text-white">
              DeepSeek MC 指令助手
            </div>
            <div className="text-[10px] text-ash-400 flex items-center gap-1">
              deepseek-chat · 流式
              <span className={`w-1 h-1 rounded-full ${hasKey ? "bg-ok" : "bg-danger"}`} />
              {hasKey ? "已配置" : "未配置 Key"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowKeyDialog(true)}
            className="flex items-center gap-1 h-7 px-2.5 rounded-full text-[11px] text-ash-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            title={hasKey ? "修改 API Key" : "配置 API Key"}
          >
            <KeyRound className="w-3 h-3" />
            {hasKey ? "Key" : "配置"}
          </button>
          {messages.length > 0 && (
            <button
              onClick={clear}
              className="flex items-center gap-1 h-7 px-2.5 rounded-full text-[11px] text-ash-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              清空
            </button>
          )}
        </div>
      </div>

      {/* 消息列表 */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-5 space-y-4"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-spacex/30 to-openai/20 border border-white/10 flex items-center justify-center mb-4">
              <Bot className="w-7 h-7 text-white" strokeWidth={1.5} />
            </div>
            <h3 className="text-[16px] font-medium text-white mb-1.5">
              告诉我你想要的 MC 指令
            </h3>
            <p className="text-[12px] text-ash-300 max-w-[320px] leading-relaxed">
              我可以生成 /give、/summon、/effect、/execute
              等任意指令。直接描述需求即可，例如「生成一只血量 1000 的末影龙」。
            </p>
            {!hasKey && (
              <button
                onClick={() => setShowKeyDialog(true)}
                className="mt-5 h-9 px-4 rounded-pill bg-white text-black text-[12px] font-medium flex items-center gap-1.5 hover:bg-ash-100 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                配置 API Key 后开始使用
              </button>
            )}
          </div>
        )}

        {messages.map((m, idx) => (
          <MessageBubble
            key={idx}
            message={m}
            streaming={streaming && idx === messages.length - 1}
          />
        ))}
      </div>

      {/* 输入区 */}
      <div className="border-t border-white/[0.06] p-3 bg-black/40">
        <ChatInput
          onSend={handleSend}
          onStop={handleStop}
          streaming={streaming}
        />
      </div>

      {/* API Key 配置弹窗 */}
      {showKeyDialog && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 backdrop-blur-md p-5 animate-fade-in"
          onClick={() => setShowKeyDialog(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl bg-gradient-to-b from-ash-800 to-ash-900 border border-white/10 p-6 shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-spacex to-openai flex items-center justify-center">
                  <KeyRound className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-[15px] font-semibold text-white">
                  配置 DeepSeek API Key
                </h3>
              </div>
              <button
                onClick={() => setShowKeyDialog(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-ash-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[12px] text-ash-300 leading-relaxed mb-3">
              Key 仅保存在你本地浏览器（localStorage），不会上传到任何服务器。
            </p>

            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxxxxxx"
              className="w-full h-11 px-3.5 rounded-xl bg-black/40 border border-white/[0.08] text-[13px] text-white placeholder:text-ash-500 outline-none focus:border-spacex/60 transition-colors font-mono"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveKey();
              }}
              autoFocus
            />

            <a
              href="https://platform.deepseek.com/api_keys"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-spacex hover:underline"
            >
              没有 Key？前往 DeepSeek 控制台获取
              <ExternalLink className="w-3 h-3" />
            </a>

            <div className="flex items-center gap-2 mt-5">
              {hasKey && (
                <button
                  onClick={handleClearKey}
                  className="flex-1 h-10 rounded-pill border border-white/12 text-ash-200 text-[12px] font-medium hover:bg-white/[0.06] transition-colors"
                >
                  清除已存 Key
                </button>
              )}
              <button
                onClick={handleSaveKey}
                disabled={!keyInput.trim()}
                className="flex-1 h-10 rounded-pill bg-white text-black text-[12px] font-medium hover:bg-ash-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
