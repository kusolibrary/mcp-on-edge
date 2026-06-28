// DeepSeek API 服务 - 生成 Minecraft 指令
// API Key 由用户在界面输入，存在 localStorage（仅本地浏览器）
const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
const STORAGE_KEY = "aura_deepseek_key";

/** 读取本地保存的 API Key */
export function getApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

/** 保存 API Key 到本地 */
export function saveApiKey(key: string): void {
  try {
    if (key) localStorage.setItem(STORAGE_KEY, key);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export type ChatRole = "system" | "user" | "assistant";
export interface ChatMessage {
  role: ChatRole;
  content: string;
}

const SYSTEM_PROMPT = `你是一位 Minecraft 资深玩家与红石工程师，擅长根据用户的自然语言需求生成可用的 Minecraft 指令。
你的输出规范：
1. 优先给出可直接复制到聊天框使用的 /give、/summon、/effect、/scoreboard、/execute 等指令。
2. 指令必须用 \`\`\`mcfunction 代码块包裹，便于用户一键复制。
3. 在代码块下方用 1-3 行简短解释指令作用与适用版本（Java/基岩）。
4. 若用户需求不清晰，给出最常见实现并提示可调整的参数。
5. 始终使用简体中文回答。`;

/**
 * 流式调用 DeepSeek
 * @param messages 对话历史
 * @param onToken 每个 token 回调
 * @returns 完整文本
 */
export async function streamDeepSeek(
  messages: ChatMessage[],
  onToken: (delta: string) => void
): Promise<string> {
  const fullMessages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages,
  ];

  const resp = await fetch(DEEPSEEK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: fullMessages,
      stream: true,
      temperature: 0.6,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`DeepSeek 调用失败 (${resp.status}): ${errText.slice(0, 200)}`);
  }

  const reader = resp.body?.getReader();
  if (!reader) throw new Error("无法读取响应流");

  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let full = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE 按 \n\n 分块
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";

    for (const part of parts) {
      const lines = part.split("\n").filter((l) => l.startsWith("data:"));
      for (const line of lines) {
        const json = line.replace(/^data:\s*/, "").trim();
        if (json === "[DONE]") return full;
        try {
          const obj = JSON.parse(json);
          const delta = obj.choices?.[0]?.delta?.content || "";
          if (delta) {
            full += delta;
            onToken(delta);
          }
        } catch {
          // 忽略解析错误的分块
        }
      }
    }
  }

  return full;
}
