// 去水印服务
// 上传模式：客户端 Canvas 处理图片（基于选区的 inpaint 简化实现）
// 链接模式：调用公共解析接口

export interface ParseResult {
  ok: boolean;
  type: "image" | "video";
  url: string; // 无水印资源 URL
  cover?: string;
  title?: string;
  author?: string;
  msg?: string;
}

/**
 * 通过链接解析无水印资源
 * 使用公共接口，若失败给出友好提示
 */
export async function parseByLink(link: string): Promise<ParseResult> {
  const trimmed = link.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error("请粘贴有效的视频/图片链接（以 http 开头）");
  }

  // 公共解析接口（备用）
  const endpoints = [
    `https://api.pearktrue.cn/api/video/parse.php?url=${encodeURIComponent(trimmed)}`,
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep);
      const data = await res.json().catch(() => null);
      if (data && (data.video || data.url || data.data?.url)) {
        const url = data.video || data.url || data.data?.url;
        return {
          ok: true,
          type: data.type === "image" ? "image" : "video",
          url,
          cover: data.cover || data.image,
          title: data.title,
          author: data.author,
        };
      }
    } catch {
      // 继续尝试下一个
    }
  }

  // 兜底：返回原链接作为预览
  return {
    ok: false,
    type: "video",
    url: trimmed,
    msg: "未能自动解析，已为你保留原链接，可手动下载或复制。",
  };
}

/**
 * Canvas 简化去水印（图片）
 * 策略：对用户选区做四周像素加权填充（inpaint 简化版）
 */
export async function removeImageWatermark(
  file: File,
  rect: { x: number; y: number; w: number; h: number } | null,
  onProgress?: (p: number) => void
): Promise<{ blob: Blob; url: string }> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);

  onProgress?.(30);

  if (rect && rect.w > 0 && rect.h > 0) {
    // 简化 inpaint：用选区上下边缘像素拉伸填充
    const { x, y, w, h } = rect;
    // 上边缘条带
    const top = ctx.getImageData(
      Math.max(0, x),
      Math.max(0, y - 2),
      Math.min(w, canvas.width - x),
      1
    );
    // 下边缘条带
    const bottom = ctx.getImageData(
      Math.max(0, x),
      Math.min(canvas.height - 1, y + h + 1),
      Math.min(w, canvas.width - x),
      1
    );

    // 将上下条带交替拉伸填入选区
    for (let row = 0; row < h; row++) {
      const src = row % 2 === 0 ? top : bottom;
      ctx.putImageData(src, x, y + row);
    }

    // 轻度模糊选区以平滑边缘
    ctx.filter = "blur(2px)";
    ctx.drawImage(
      canvas,
      x,
      y,
      w,
      h,
      x,
      y,
      w,
      h
    );
    ctx.filter = "none";
  }

  onProgress?.(80);

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), "image/png")
  );
  onProgress?.(100);
  const url = URL.createObjectURL(blob);
  return { blob, url };
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
