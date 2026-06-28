import { useState } from "react";
import { Eraser, Link2, Wand2, Download, Info } from "lucide-react";
import UploadCard from "./UploadCard";
import LinkInput from "./LinkInput";
import ResultPanel from "./ResultPanel";
import { useIslandStore } from "@/store/useIslandStore";
import {
  parseByLink,
  removeImageWatermark,
  type ParseResult,
} from "@/services/watermarkApi";

type Mode = "upload" | "link";

export default function WatermarkRemover() {
  const [mode, setMode] = useState<Mode>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkResult, setLinkResult] = useState<ParseResult | null>(null);
  const [uploadResult, setUploadResult] = useState<{
    url: string;
    type: "image" | "video";
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const island = useIslandStore();

  const handleFile = (f: File) => {
    setFile(f);
    setUploadResult(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setUploadResult(null);
  };

  const handleProcess = async () => {
    if (!file) return;
    setProcessing(true);
    island.show("开始处理图片…");

    try {
      island.update(15, "加载图片…");
      // 简化：不要求用户框选，整张图自动尝试（可选）
      const { url } = await removeImageWatermark(file, null, (p) => {
        island.update(p, p < 50 ? "分析像素…" : p < 90 ? "去除水印…" : "导出…");
      });
      setUploadResult({ url, type: "image" });
      island.done("处理完成，可下载");
    } catch (e) {
      island.error("处理失败：" + (e as Error).message.slice(0, 40));
    } finally {
      setProcessing(false);
    }
  };

  const handleParseLink = async (link: string) => {
    setLinkLoading(true);
    setLinkResult(null);
    island.show("解析链接中…");
    try {
      island.update(40, "请求解析接口…");
      const r = await parseByLink(link);
      island.update(80, "获取资源…");
      setLinkResult(r);
      island.done(r.ok ? "解析成功" : "已保留原链接");
    } catch (e) {
      island.error("解析失败：" + (e as Error).message.slice(0, 40));
    } finally {
      setLinkLoading(false);
    }
  };

  const isImage = file?.type.startsWith("image/");

  return (
    <div className="space-y-5">
      {/* 模式切换 */}
      <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.06] w-fit">
        <ModeBtn
          active={mode === "upload"}
          onClick={() => setMode("upload")}
          icon={Eraser}
          label="上传文件"
        />
        <ModeBtn
          active={mode === "link"}
          onClick={() => setMode("link")}
          icon={Link2}
          label="复制链接"
        />
      </div>

      {mode === "upload" ? (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="space-y-4">
            <UploadCard
              onFile={handleFile}
              file={file}
              previewUrl={previewUrl}
              onClear={clearFile}
            />

            {file && isImage && (
              <button
                disabled={processing}
                onClick={handleProcess}
                className="w-full h-11 rounded-full bg-white text-black text-[13px] font-medium flex items-center justify-center gap-2 hover:bg-ash-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Wand2 className="w-4 h-4" />
                {processing ? "处理中…" : "一键去水印"}
              </button>
            )}

            {file && !isImage && (
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 flex items-start gap-2 text-[12px] text-ash-200">
                <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-spacex" />
                <span>
                  视频去水印建议使用「复制链接」模式：在抖音/快手 App
                  内点击分享 → 复制链接，回到这里粘贴即可。
                </span>
              </div>
            )}
          </div>

          <div>
            {uploadResult ? (
              <ResultPanel
                result={{ ok: true, type: "image", url: uploadResult.url }}
                localUrl={uploadResult.url}
                type="image"
              />
            ) : (
              <div className="h-full min-h-[260px] rounded-2xl border border-dashed border-white/[0.06] flex items-center justify-center text-[12px] text-ash-400">
                <div className="text-center">
                  <Download className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  处理后的图片将显示在此处
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="space-y-4">
            <LinkInput onParse={handleParseLink} loading={linkLoading} />
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-[12px] text-ash-200 space-y-2">
              <div className="font-medium text-white">支持平台</div>
              <div className="flex flex-wrap gap-1.5">
                {["抖音", "快手", "小红书", "微博", "B站", "TikTok"].map(
                  (p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[11px]"
                    >
                      {p}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <div>
            {linkResult ? (
              <ResultPanel
                result={linkResult}
                type={linkResult.type}
              />
            ) : (
              <div className="h-full min-h-[260px] rounded-2xl border border-dashed border-white/[0.06] flex items-center justify-center text-[12px] text-ash-400">
                <div className="text-center">
                  <Link2 className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  解析结果将显示在此处
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ModeBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Eraser;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12px] font-medium transition-all ${
        active
          ? "bg-white text-black"
          : "text-ash-200 hover:text-white hover:bg-white/[0.06]"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}
