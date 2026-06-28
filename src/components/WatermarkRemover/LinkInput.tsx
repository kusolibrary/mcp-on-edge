import { useState } from "react";
import { Link2, ArrowRight, ClipboardPaste } from "lucide-react";

interface Props {
  onParse: (link: string) => void;
  loading: boolean;
}

export default function LinkInput({ onParse, loading }: Props) {
  const [value, setValue] = useState("");

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setValue(text);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
      <div className="flex items-center gap-2 mb-3 text-[12px] text-ash-200">
        <Link2 className="w-3.5 h-3.5" />
        <span>粘贴抖音 / 快手 / 小红书 / 微博等链接</span>
      </div>

      <div className="flex items-stretch gap-2">
        <div className="flex-1 flex items-center gap-2 h-11 px-3.5 rounded-xl bg-black/40 border border-white/[0.08] focus-within:border-spacex/60 transition-colors">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value.trim() && !loading) {
                onParse(value);
              }
            }}
            placeholder="https://v.douyin.com/xxxxxxx"
            className="flex-1 bg-transparent outline-none text-[13px] text-white placeholder:text-ash-400"
          />
          <button
            onClick={handlePaste}
            className="text-ash-300 hover:text-white transition-colors"
            title="从剪贴板粘贴"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          disabled={!value.trim() || loading}
          onClick={() => value.trim() && onParse(value)}
          className="h-11 px-5 rounded-xl bg-white text-black text-[13px] font-medium flex items-center gap-1.5 hover:bg-ash-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "解析中" : "解析"}
          {!loading && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
