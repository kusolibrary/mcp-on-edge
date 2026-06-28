import { useCallback, useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles,
  Grid3x3,
} from "lucide-react";
import { useIslandStore } from "@/store/useIslandStore";

interface GalleryItem {
  id: string;
  name: string;
  url: string; // objectURL
  blob: Blob;
  width: number;
  height: number;
  size: number;
  createdAt: number;
}

const STORAGE_DB = "aura-gallery";
const STORE_NAME = "images";

// IndexedDB 简易封装，用于持久化图片
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(STORAGE_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(item: GalleryItem) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(id: string) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbClear() {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbAll(): Promise<GalleryItem[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result as GalleryItem[]);
    req.onerror = () => reject(req.error);
  });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 / 1024).toFixed(2) + " MB";
}

export default function GalleryPanel() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const island = useIslandStore();

  // 初始加载持久化数据
  useEffect(() => {
    dbAll()
      .then((saved) => {
        // 重新生成 objectURL
        const restored = saved
          .sort((a, b) => a.createdAt - b.createdAt)
          .map((it) => ({ ...it, url: URL.createObjectURL(it.blob) }));
        setItems(restored);
      })
      .catch(() => {});
  }, []);

  // 卸载时回收 objectURL
  useEffect(() => {
    return () => {
      items.forEach((it) => URL.revokeObjectURL(it.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = useCallback(
    async (files: FileList | File[]) => {
      const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (!arr.length) {
        island.error("仅支持图片文件");
        return;
      }
      island.show(`正在添加 ${arr.length} 张图片…`);

      const newItems: GalleryItem[] = [];
      for (let i = 0; i < arr.length; i++) {
        const f = arr[i];
        const url = URL.createObjectURL(f);
        const dim = await getImageSize(url);
        const item: GalleryItem = {
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`,
          name: f.name,
          url,
          blob: f,
          width: dim.w,
          height: dim.h,
          size: f.size,
          createdAt: Date.now() + i,
        };
        newItems.push(item);
        island.update(((i + 1) / arr.length) * 90, `添加 ${i + 1}/${arr.length}`);
        try {
          await dbPut(item);
        } catch {
          /* 持久化失败不影响展示 */
        }
      }
      setItems((prev) => [...prev, ...newItems]);
      island.done(`已添加 ${newItems.length} 张图片`);
    },
    [island]
  );

  const handleDelete = async (id: string) => {
    const target = items.find((it) => it.id === id);
    if (target) URL.revokeObjectURL(target.url);
    setItems((prev) => prev.filter((it) => it.id !== id));
    setLightboxIndex(null);
    try {
      await dbDelete(id);
    } catch {
      /* ignore */
    }
  };

  const handleClearAll = async () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
    setLightboxIndex(null);
    try {
      await dbClear();
    } catch {
      /* ignore */
    }
    island.done("画廊已清空");
  };

  const handleDownload = (item: GalleryItem) => {
    const a = document.createElement("a");
    a.href = item.url;
    a.download = item.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // lightbox 键盘导航
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)));
      else if (e.key === "ArrowRight")
        setLightboxIndex((i) =>
          i === null ? null : Math.min(items.length - 1, i + 1)
        );
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxIndex, items.length]);

  const totalSize = items.reduce((sum, it) => sum + it.size, 0);

  return (
    <div className="space-y-5">
      {/* 头部说明 */}
      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-r from-white/[0.04] to-transparent p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02] border border-white/10 flex items-center justify-center flex-shrink-0">
          <ImageIcon className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-white">
            图片展示画廊
          </div>
          <div className="text-[11px] text-ash-400 mt-0.5">
            上传任意图片，即时在展示页中陈列。图片保存在本地浏览器，刷新不丢失。
          </div>
        </div>
        {items.length > 0 && (
          <div className="flex items-center gap-3 text-[11px] text-ash-400 font-mono">
            <span>{items.length} 张</span>
            <span className="w-px h-3 bg-white/10" />
            <span>{formatSize(totalSize)}</span>
          </div>
        )}
      </div>

      {/* 上传区 */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border border-dashed p-10 text-center transition-all ${
          dragging
            ? "drop-active border-white/40"
            : "border-white/[0.14] hover:border-white/30 hover:bg-white/[0.02]"
        }`}
      >
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-b from-white/10 to-white/[0.02] border border-white/[0.08] grid place-items-center">
          <UploadCloud className="w-6 h-6 text-white" strokeWidth={1.5} />
        </div>
        <h3 className="text-[16px] font-medium text-white mb-1.5">
          拖拽图片到此处，或{" "}
          <em className="font-display italic font-normal text-white">点击上传</em>
        </h3>
        <p className="text-[12.5px] text-ash-400">
          支持 <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white/[0.06] text-white">JPG · PNG · WebP · GIF</code>{" "}
          · 可多选 · 本地存储
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* 展示页 */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] py-16 text-center">
          <Grid3x3 className="w-8 h-8 mx-auto mb-3 text-ash-600" strokeWidth={1.4} />
          <p className="text-[13px] text-ash-400">
            展示页暂无图片，上传后将在此陈列
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* 工具栏 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[12px] text-ash-300">
              <Sparkles className="w-3.5 h-3.5 text-spacex" />
              <span>展示页 · 共 {items.length} 张</span>
            </div>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 h-8 px-3 rounded-pill text-[12px] text-ash-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              清空画廊
            </button>
          </div>

          {/* 网格展示 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="group relative aspect-square rounded-xl overflow-hidden bg-bg-elev border border-white/[0.06] hover:border-white/20 transition-colors animate-fade-in"
              >
                <img
                  src={item.url}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* 渐变遮罩 + 操作 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <IconBtn
                    title="查看大图"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIndex(idx);
                    }}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </IconBtn>
                  <IconBtn
                    title="下载"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(item);
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </IconBtn>
                  <IconBtn
                    title="删除"
                    danger
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </IconBtn>
                </div>
                {/* 底部信息 */}
                <div className="absolute bottom-0 left-0 right-0 p-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="text-[11px] text-white truncate font-medium">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-ash-300 font-mono mt-0.5">
                    {item.width}×{item.height} · {formatSize(item.size)}
                  </div>
                </div>
                {/* 点击整张图打开大图 */}
                <button
                  className="absolute inset-0"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label="查看大图"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox 大图查看 */}
      {lightboxIndex !== null && items[lightboxIndex] && (
        <Lightbox
          item={items[lightboxIndex]}
          index={lightboxIndex}
          total={items.length}
          onClose={() => setLightboxIndex(null)}
          onPrev={() =>
            setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)))
          }
          onNext={() =>
            setLightboxIndex((i) =>
              i === null ? null : Math.min(items.length - 1, i + 1)
            )
          }
          onDownload={() => handleDownload(items[lightboxIndex])}
          onDelete={() => handleDelete(items[lightboxIndex].id)}
        />
      )}
    </div>
  );
}

function getImageSize(url: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => resolve({ w: 0, h: 0 });
    img.src = url;
  });
}

function IconBtn({
  children,
  onClick,
  title,
  danger,
}: {
  children: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`w-7 h-7 rounded-lg grid place-items-center backdrop-blur-md border border-white/10 transition-colors ${
        danger
          ? "bg-black/60 text-white hover:bg-red-500 hover:text-white"
          : "bg-black/60 text-white hover:bg-white hover:text-black"
      }`}
    >
      {children}
    </button>
  );
}

function Lightbox({
  item,
  index,
  total,
  onClose,
  onPrev,
  onNext,
  onDownload,
  onDelete,
}: {
  item: GalleryItem;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDownload: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] bg-black/90 backdrop-blur-xl flex items-center justify-center animate-fade-in p-4"
      onClick={onClose}
    >
      {/* 顶部工具栏 */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4">
        <div className="text-[12px] text-ash-300 font-mono">
          {index + 1} / {total} · {item.name}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDownload();
            }}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-pill bg-white/10 hover:bg-white/20 text-white text-[12px] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            下载
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-pill bg-red-500/20 hover:bg-red-500 text-white text-[12px] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            删除
          </button>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-pill bg-white/10 hover:bg-white/20 grid place-items-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 左右切换 */}
      {index > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-pill bg-white/10 hover:bg-white/20 grid place-items-center text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {index < total - 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-pill bg-white/10 hover:bg-white/20 grid place-items-center text-white transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* 图片 */}
      <img
        src={item.url}
        alt={item.name}
        onClick={(e) => e.stopPropagation()}
        className="max-w-[92vw] max-h-[82vh] object-contain rounded-lg shadow-2xl animate-fade-in"
      />

      {/* 底部信息 */}
      <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
        <div className="text-[11px] text-ash-400 font-mono">
          {item.width}×{item.height} · {formatSize(item.size)} · ESC 关闭 · ← → 切换
        </div>
      </div>
    </div>
  );
}
