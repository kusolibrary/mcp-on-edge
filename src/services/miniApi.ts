// 迷你世界玩家主页查询服务 - 接入 api.yuafeng.cn
const MINI_API = "https://api.yuafeng.cn/API/ly/mini_cha.php";

export interface MiniHomeResult {
  ok: boolean;
  uin: string;
  name: string;
  avatar: string;
  level: string;
  sign: string;
  raw?: unknown;
  msg?: string;
}

/**
 * 查询《迷你世界》玩家主页信息
 * @param uin 玩家绑定的迷你号
 */
export async function queryMiniHome(uin: string): Promise<MiniHomeResult> {
  const trimmed = uin.trim();
  if (!/^\d{4,12}$/.test(trimmed)) {
    throw new Error("请输入玩家绑定的有效迷你号（4-12 位数字）");
  }

  const url = `${MINI_API}?uin=${encodeURIComponent(trimmed)}`;

  // 尝试直接 fetch（多数浏览器允许），失败则回退到 no-cors 模式
  let res: Response;
  try {
    res = await fetch(url, { method: "GET" });
  } catch {
    res = await fetch(url, { method: "GET", mode: "no-cors" });
  }

  const text = await res.text();
  let data: any = null;
  try {
    data = JSON.parse(text);
  } catch {
    // 接口可能返回非标准 JSON
    data = { raw: text };
  }

  // 适配多种返回结构
  const name = data.name || data.nickname || data.data?.name || "未知";
  const avatar =
    data.avatar ||
    data.head ||
    data.data?.avatar ||
    `https://q.qlogo.cn/g?b=qq&nk=${trimmed}&s=140`;
  const level = data.level || data.data?.level || data.lv || "未知";
  const sign = data.sign || data.signature || data.data?.sign || "这个人很懒，什么都没留下";

  return {
    ok: Number(data.code) === 1 || !!data.name || !!data.data,
    uin: trimmed,
    name,
    avatar,
    level,
    sign,
    raw: data,
    msg: data.msg,
  };
}
