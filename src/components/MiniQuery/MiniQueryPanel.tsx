import { useState } from "react";
import { Search, AlertCircle, User, Hash, Gamepad2, Sparkles } from "lucide-react";
import { queryMiniHome, type MiniHomeResult } from "@/services/miniApi";
import { useIslandStore } from "@/store/useIslandStore";

export default function MiniQueryPanel() {
  const [uin, setUin] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MiniHomeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const island = useIslandStore();

  const handleQuery = async () => {
    if (!uin.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    island.show("正在查询迷你世界主页…");

    try {
      const r = await queryMiniHome(uin);
      island.update(70, "解析玩家数据…");
      setResult(r);
      island.done(r.ok ? "查询成功" : "查询完成");
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      island.error("查询失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 头部说明 - 强调这是迷你世界查询 */}
      <div className="rounded-2xl border border-openai/20 bg-gradient-to-r from-openai/[0.06] to-transparent p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-openai/30 to-spacex/20 border border-white/10 flex items-center justify-center flex-shrink-0">
          <Gamepad2 className="w-5 h-5 text-openai" />
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-white">
            迷你世界玩家主页查询
          </div>
          <div className="text-[11px] text-ash-300 mt-0.5">
            输入玩家绑定的迷你号，查询对应玩家在《迷你世界》游戏内的主页信息
          </div>
        </div>
      </div>

      {/* 输入区 */}
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
        <div className="flex items-center gap-2 mb-3 text-[12px] text-ash-200">
          <Sparkles className="w-3.5 h-3.5 text-openai" />
          <span>输入玩家绑定的迷你号进行查询</span>
        </div>

        <div className="flex items-stretch gap-2">
          <div className="flex-1 flex items-center gap-2 h-12 px-4 rounded-xl bg-black/40 border border-white/[0.08] focus-within:border-openai/60 transition-colors">
            <Hash className="w-4 h-4 text-ash-300" />
            <input
              type="number"
              value={uin}
              onChange={(e) => setUin(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && uin.trim() && !loading) handleQuery();
              }}
              placeholder="请输入玩家绑定的迷你号"
              className="flex-1 bg-transparent outline-none text-[14px] text-white placeholder:text-ash-400"
            />
          </div>
          <button
            disabled={!uin.trim() || loading}
            onClick={handleQuery}
            className="h-12 px-6 rounded-xl bg-white text-black text-[13px] font-medium flex items-center gap-1.5 hover:bg-ash-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Search className="w-4 h-4" />
            {loading ? "查询中" : "查询"}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-ash-400">
          数据来源：api.yuafeng.cn · 仅查询迷你世界公开主页信息
        </p>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-4 flex items-start gap-2 text-[12px] text-red-300 animate-fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* 结果卡片 */}
      {result && (
        <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-6 animate-fade-in">
          {/* 迷你世界标签 */}
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-openai/15 border border-openai/30 text-[10px] text-openai font-medium">
              <Gamepad2 className="w-2.5 h-2.5" />
              迷你世界玩家
            </span>
          </div>

          <div className="flex items-start gap-5">
            <div className="relative flex-shrink-0">
              <img
                src={result.avatar}
                alt={result.name}
                className="w-20 h-20 rounded-2xl object-cover border border-white/10 bg-ash-700"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' fill='%233A3A3C'/><text x='50%25' y='50%25' fill='%238E8E93' font-size='28' text-anchor='middle' dominant-baseline='central' font-family='sans-serif'>?</text></svg>";
                }}
              />
              <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-spacex to-openai text-[10px] text-white font-medium border-2 border-black">
                Lv.{result.level}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-ash-300" />
                <h3 className="text-[18px] font-semibold text-white truncate">
                  {result.name}
                </h3>
              </div>
              <div className="mt-1 text-[12px] text-ash-300">
                迷你号：{result.uin}
              </div>
              <p className="mt-3 text-[13px] text-ash-100 leading-relaxed line-clamp-3">
                {result.sign}
              </p>
            </div>
          </div>

          {/* 信息网格 */}
          <div className="mt-5 pt-5 border-t border-white/[0.06] grid grid-cols-3 gap-3">
            <InfoCell label="游戏等级" value={`Lv.${result.level}`} />
            <InfoCell label="迷你号" value={result.uin} />
            <InfoCell label="在线状态" value={result.ok ? "在线" : "未知"} />
          </div>

          {result.msg && (
            <p className="mt-3 text-[11px] text-ash-400">提示：{result.msg}</p>
          )}
        </div>
      )}
    </div>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-black/30 border border-white/[0.04] p-3">
      <div className="text-[10px] text-ash-400 uppercase tracking-wider">
        {label}
      </div>
      <div className="mt-1 text-[13px] text-white font-medium truncate">
        {value}
      </div>
    </div>
  );
}
