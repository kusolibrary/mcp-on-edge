## 1. 架构设计

```mermaid
flowchart LR
    subgraph Frontend["前端 (React + Vite + Tailwind)"]
        A["页面与组件层"]
        B["状态管理 (Zustand)"]
        C["API 服务层"]
    end
    subgraph External["外部服务"]
        D["api.yuafeng.cn<br/>迷你主页查询"]
        E["DeepSeek API<br/>MC 指令生成"]
        F["去水印解析服务<br/>(客户端模拟 + 公共 API)"]
    end
    A --> B
    B --> C
    C --> D
    C --> E
    C --> F
```

纯前端 SPA 架构，无自建后端。所有外部 API 通过前端 service 层直接调用，规避跨域的请求通过 JSONP / 代理域名 / 浏览器直连处理。

## 2. 技术说明
- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite (vite-init 模板)
- **样式**：Tailwind CSS 3
- **状态管理**：Zustand（教程进度、灵动岛状态、对话历史）
- **路由**：单页无路由（所有功能在主页 Tab 内切换）
- **图标**：lucide-react
- **HTTP 客户端**：原生 fetch（DeepSeek 走 SSE 流式）
- **持久化**：localStorage（教程是否完成、历史记录）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 单页主页，包含 Hero、Tab、灵动岛、教程引导 |

## 4. API 定义

### 4.1 迷你主页查询
```typescript
// GET https://api.yuafeng.cn/API/ly/mini_cha.php?uin={qq号}
interface MiniHomeResponse {
  code: number;        // 1 表示成功
  name: string;        // 昵称
  uin: string;         // QQ 号
  avatar: string;      // 头像 URL
  level: string;       // 等级
  sign?: string;       // 签名
  msg?: string;        // 提示信息
}
```

### 4.2 DeepSeek 对话（流式）
```typescript
// POST https://api.deepseek.com/chat/completions
// Headers: Authorization: Bearer sk-xxx, Content-Type: application/json
interface DeepSeekRequest {
  model: 'deepseek-chat';
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  stream: true;
}
// SSE 流式响应，逐 token 推送
```

### 4.3 去水印
- 上传模式：客户端 Canvas 处理图片水印（inpaint 算法 + 用户涂抹选区），视频通过 ffmpeg.wasm 调用（或预留接口）。
- 链接模式：调用公共解析接口（如 https://api.pearktrue.cn/api/video/parse.php?url=）返回无水印视频 URL。

## 5. 组件结构

```
src/
├── components/
│   ├── NavBar.tsx              # 顶部毛玻璃导航
│   ├── Hero.tsx                # Hero 区
│   ├── DynamicIsland.tsx       # 灵动岛进度提示
│   ├── TabSwitcher.tsx         # 三 Tab 切换
│   ├── WatermarkRemover/
│   │   ├── UploadCard.tsx      # 上传区
│   │   ├── LinkInput.tsx       # 链接输入
│   │   └── ResultPanel.tsx     # 结果区
│   ├── MiniQuery/
│   │   └── MiniQueryPanel.tsx  # 迷你查询面板
│   ├── DeepSeekChat/
│   │   ├── ChatWindow.tsx      # 对话窗口
│   │   ├── MessageBubble.tsx   # 消息气泡
│   │   └── ChatInput.tsx       # 输入框
│   └── Tutorial/
│       ├── TutorialOverlay.tsx # 教程引导层
│       └── Spotlight.tsx       # 圈选高亮框
├── store/
│   ├── useIslandStore.ts       # 灵动岛状态
│   ├── useTutorialStore.ts     # 教程状态
│   └── useChatStore.ts         # 对话历史
├── services/
│   ├── miniApi.ts              # 迷你主页查询
│   ├── deepseekApi.ts          # DeepSeek 调用
│   └── watermarkApi.ts         # 去水印解析
├── hooks/
│   └── useElementRect.ts       # 获取元素位置（教程用）
├── constants/
│   └── tutorial.ts             # 教程步骤定义
└── App.tsx
```

## 6. 关键实现说明

### 6.1 灵动岛
Zustand 维护 `{ visible, status: 'idle'|'working'|'done'|'error', progress: 0-100, text }`，CSS 通过 `transition: all 0.5s cubic-bezier(0.34,1.56,0.64,1)` 实现弹性形变。

### 6.2 新手教程圈选
- 每个目标元素标注 `data-tutorial="step-id"`
- 教程激活时通过 `getBoundingClientRect()` 获取位置
- 4 个 box-shadow（上/下/左/右）实现遮罩镂空效果，高亮框平滑插值移动到目标位置
- 支持「下一步」「跳过」(二次确认对话框)、「完成」

### 6.3 DeepSeek 流式
使用 `fetch` + `ReadableStream` 读取 SSE，逐 token append 到当前 assistant 消息，渲染流式打字光标。

### 6.4 安全提示
DeepSeek API key 为前端硬编码（用户主动提供），生产环境应通过后端代理。当前实现直接调用，浏览器 CORS 由 DeepSeek 官方支持。
