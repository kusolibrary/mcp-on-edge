export interface TutorialStep {
  id: string;
  selector: string; // data-tutorial 属性值
  title: string;
  description: string;
  /** 气泡位置: top | bottom | left | right */
  placement: "top" | "bottom" | "left" | "right";
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "hero",
    selector: "hero",
    title: "欢迎来到 AuraRemove",
    description:
      "一站式去水印工具，融合苹果的克制、SpaceX 的工程感与 OpenAI 的智能。让我们用 30 秒认识所有功能。",
    placement: "bottom",
  },
  {
    id: "tab",
    selector: "tab-switcher",
    title: "四大功能切换",
    description:
      "在「去水印」「迷你世界」「DeepSeek MC」「图片展示」之间一键切换，每个 Tab 都是独立工作区。",
    placement: "bottom",
  },
  {
    id: "watermark",
    selector: "panel-watermark",
    title: "去水印工作区",
    description:
      "支持拖拽上传图片或视频，也可粘贴抖音/快手/小红书等链接，自动解析无水印原文件。",
    placement: "right",
  },
  {
    id: "mini",
    selector: "panel-mini",
    title: "迷你世界主页查询",
    description:
      "输入玩家绑定的迷你号，查询对应《迷你世界》玩家主页：昵称、头像、游戏等级与个性签名。",
    placement: "left",
  },
  {
    id: "deepseek",
    selector: "panel-deepseek",
    title: "DeepSeek MC 指令",
    description:
      "对话式告诉 AI 你的需求，它会实时生成 Minecraft 指令。支持多轮对话与流式输出。",
    placement: "left",
  },
  {
    id: "gallery",
    selector: "panel-gallery",
    title: "图片展示画廊",
    description:
      "上传任意图片，即时在画廊展示页中以网格陈列。点击任意图片可全屏查看大图，支持下载与删除。",
    placement: "left",
  },
  {
    id: "island",
    selector: "dynamic-island",
    title: "灵动岛进度提示",
    description:
      "所有处理任务都会在顶部灵动岛实时显示进度，完成后自动收起。完全不打扰你的工作流。",
    placement: "bottom",
  },
];
