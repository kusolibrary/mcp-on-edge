import { useRef, useState, type DragEvent } from "react";
import { UploadCloud, Image as ImageIcon, Film, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onFile: (file: File) => void;
  file: File | null;
  previewUrl: string | null;
  onClear: () => void;
}

export default function UploadCard({ onFile, file, previewUrl, onClear }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFile(f);
  };

  const isVideo = file?.type.startsWith("video/");
  const isImage = file?.type.startsWith("image/");

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />

      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "group cursor-pointer rounded-2xl border-2 border-dashed border-white/[0.12] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 p-10 text-center",
            dragging && "drop-active"
          )}
        >
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-spacex/30 to-openai/20 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <UploadCloud className="w-7 h-7 text-white" strokeWidth={1.5} />
          </div>
          <p className="text-[15px] text-white font-medium">
            拖拽文件到此处，或点击上传
          </p>
          <p className="text-[12px] text-ash-300 mt-1.5">
            支持 JPG / PNG / MP4 / MOV，单文件 ≤ 50MB
          </p>
          <div className="mt-5 flex items-center justify-center gap-4 text-[11px] text-ash-300">
            <span className="flex items-center gap-1">
              <ImageIcon className="w-3 h-3" /> 图片
            </span>
            <span className="flex items-center gap-1">
              <Film className="w-3 h-3" /> 视频
            </span>
          </div>
        </div>
      ) : (
        <div className="relative rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
          <button
            onClick={onClear}
            className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white/80 hover:text-white hover:bg-black/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="aspect-video bg-black flex items-center justify-center">
            {isImage && previewUrl && (
              <img
                src={previewUrl}
                alt="preview"
                className="max-w-full max-h-full object-contain"
              />
            )}
            {isVideo && previewUrl && (
              <video
                src={previewUrl}
                controls
                className="max-w-full max-h-full"
              />
            )}
          </div>

          <div className="px-4 py-3 flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              {isImage ? (
                <ImageIcon className="w-3.5 h-3.5 text-spacex flex-shrink-0" />
              ) : (
                <Film className="w-3.5 h-3.5 text-openai flex-shrink-0" />
              )}
              <span className="text-white truncate max-w-[200px]">
                {file.name}
              </span>
              <span className="text-ash-300 flex-shrink-0">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            <button
              onClick={() => inputRef.current?.click()}
              className="text-spacex hover:text-blue-400 transition-colors"
            >
              更换
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
