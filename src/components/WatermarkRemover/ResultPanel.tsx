import { Download, Copy, Check, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { ParseResult } from "@/services/watermarkApi";

interface Props {
  result: ParseResult;
  /** 上传模式下的本地结果 URL */
  localUrl?: string | null;
  type: "image" | "video";
}

export default function ResultPanel({ result, localUrl, type }: Props) {
  const [copied, setCopied] = useState(false);
  const displayUrl = localUrl || result.url;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden animate-fade-in">
      <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12px] text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-openai" />
          处理结果
        </div>
        {!result.ok && (
          <span className="text-[11px] text-amber-400">部分成功</span>
        )}
      </div>

      <div className="aspect-video bg-black flex items-center justify-center">
        {type === "image" ? (
          <img
            src={displayUrl}
            alt="result"
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <video
            src={displayUrl}
            poster={result.cover}
            controls
            className="max-w-full max-h-full"
          />
        )}
      </div>

      {(result.title || result.author) && (
        <div className="px-4 py-2 text-[12px] text-ash-200 border-b border-white/[0.06]">
          {result.title && <div className="truncate">{result.title}</div>}
          {result.author && (
            <div className="text-ash-400 text-[11px] mt-0.5">
              作者：{result.author}
            </div>
          )}
        </div>
      )}

      {result.msg && (
        <div className="px-4 py-2 text-[11px] text-ash-300 bg-amber-500/[0.04] border-b border-white/[0.04]">
          {result.msg}
        </div>
      )}

      <div className="px-4 py-3 flex items-center gap-2">
        <a
          href={displayUrl}
          download
          target="_blank"
          rel="noreferrer"
          className="flex-1 h-9 rounded-full bg-white text-black text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-ash-100 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          下载
        </a>
        <button
          onClick={handleCopy}
          className="flex-1 h-9 rounded-full border border-white/[0.12] text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-white/[0.06] transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-openai" />
              已复制
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              复制链接
            </>
          )}
        </button>
        {!localUrl && (
          <a
            href={result.url}
            target="_blank"
            rel="noreferrer"
            className="w-9 h-9 rounded-full border border-white/[0.12] text-white flex items-center justify-center hover:bg-white/[0.06] transition-colors"
            title="新窗口打开"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
