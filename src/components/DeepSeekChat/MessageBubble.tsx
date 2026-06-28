import { useState, type ReactNode } from "react";
import { Copy, Check } from "lucide-react";
import type { ChatMessage } from "@/services/deepseekApi";

interface Props {
  message: ChatMessage;
  streaming?: boolean;
}

/** 简单的 markdown 渲染：分离代码块与普通文本 */
function renderContent(content: string, streaming?: boolean): ReactNode {
  if (!content) {
    return streaming ? (
      <span className="typing-cursor text-openai">▋</span>
    ) : null;
  }

  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("```")) {
      const match = part.match(/```(\w*)\n?([\s\S]*?)```/);
      if (match) {
        const lang = match[1] || "mcfunction";
        const code = match[2];
        // 最后一个代码块且仍在流式输出时，不显示复制按钮（避免抖动）
        const isLast = idx === parts.length - 1;
        return (
          <CodeBlock
            key={idx}
            code={code}
            lang={lang}
            streaming={streaming && isLast}
          />
        );
      }
    }
    return (
      <p
        key={idx}
        className="whitespace-pre-wrap leading-relaxed text-ash-100"
      >
        {part}
        {streaming && idx === parts.length - 1 && (
          <span className="typing-cursor text-openai" />
        )}
      </p>
    );
  });
}

function CodeBlock({
  code,
  lang,
  streaming,
}: {
  code: string;
  lang: string;
  streaming?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-white/[0.08] bg-black/60">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06] bg-white/[0.02]">
        <span className="text-[10px] uppercase tracking-wider text-ash-300">
          {lang}
        </span>
        {!streaming && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] text-ash-200 hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-openai" /> 已复制
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" /> 复制
              </>
            )}
          </button>
        )}
      </div>
      <pre className="px-4 py-3 overflow-x-auto text-[12px] leading-relaxed font-mono text-ash-50">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function MessageBubble({ message, streaming }: Props) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-white/[0.08] px-4 py-2.5 text-[13px] text-white leading-relaxed">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-spacex to-openai flex items-center justify-center text-[10px] font-bold text-white">
        AI
      </div>
      <div className="flex-1 min-w-0 pt-0.5 text-[13px] space-y-1">
        {renderContent(message.content, streaming)}
      </div>
    </div>
  );
}
