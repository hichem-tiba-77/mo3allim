"use client";

import React, { useRef, useState } from "react";
import { FileText, ImagePlus, Upload, X } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/context/AuthContext";
import { ai, AiAnswer } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";
import { AiMetaLine } from "@/components/ai/AiMetaLine";
import { openLesson } from "@/components/ai/ChatBox";

const EXAMPLE =
  "docker: Error response from daemon: driver failed programming external connectivity on endpoint web: Bind for 0.0.0.0:8080 failed: port is already allocated.";

const MAX_FILES = 4;
const MAX_PDF_MB = 15;

interface Attachment {
  name: string;
  mime: string;
  data: string; // base64 without the data: prefix
  preview?: string; // data URL for images
  sizeKb: number;
}

const readAsDataUrl = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(new Error("Could not read the file."));
    r.readAsDataURL(file);
  });

/** Photos are resized to max 1600px JPEG: faster upload, same readability for the AI. */
async function shrinkImage(file: File): Promise<{ dataUrl: string; mime: string }> {
  const url = await readAsDataUrl(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("This image format is not supported. Try JPG or PNG."));
    i.src = url;
  });
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  if (scale === 1 && file.size < 1_500_000) return { dataUrl: url, mime: file.type || "image/jpeg" };
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL("image/jpeg", 0.85), mime: "image/jpeg" };
}

async function toAttachment(file: File): Promise<Attachment> {
  if (file.type === "application/pdf") {
    if (file.size > MAX_PDF_MB * 1024 * 1024) throw new Error(`"${file.name}" is larger than ${MAX_PDF_MB} MB.`);
    const dataUrl = await readAsDataUrl(file);
    return { name: file.name, mime: file.type, data: dataUrl.split(",")[1], sizeKb: Math.round(file.size / 1024) };
  }
  if (file.type.startsWith("image/")) {
    const { dataUrl, mime } = await shrinkImage(file);
    const data = dataUrl.split(",")[1];
    return { name: file.name || "pasted-image.png", mime, data, preview: dataUrl, sizeKb: Math.round((data.length * 3) / 4 / 1024) };
  }
  throw new Error(`"${file.name}" is not a photo or a PDF.`);
}

export default function ExplainPage() {
  const { user, openAuthModal } = useAuth();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [answer, setAnswer] = useState<AiAnswer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (list: FileList | File[]) => {
    setError(null);
    const all = Array.from(list);
    const incoming = all.slice(0, MAX_FILES - files.length);
    if (all.length > incoming.length) setError(`You can attach up to ${MAX_FILES} files.`);
    try {
      const converted = await Promise.all(incoming.map(toAttachment));
      setFiles((f) => [...f, ...converted].slice(0, MAX_FILES));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const explain = async () => {
    if (!user) return openAuthModal();
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      setAnswer(
        await ai.askFull({
          mode: "explain",
          message: text,
          attachments: files.map(({ mime, data, name }) => ({ mime, data, name })),
        })
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const canSend = !loading && (text.trim().length > 0 || files.length > 0);

  return (
    <SiteShell>
      <section className="pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[920px]">
          <p className="font-mono-data text-[12px] text-[#037A4E]">AI · Explain it simply</p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">Explain it simply</h1>
          <p className="text-[16px] text-[#4B5D78] mt-2">
            Paste documentation, a French course paragraph or an error message, or upload a photo or a PDF (slides, a TP, a
            screenshot of an error, your handwritten notes). The AI tutor breaks it down step by step and points you to the right
            lessons.
          </p>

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
            className={`mt-6 rounded-2xl border bg-white transition-colors ${
              dragging ? "border-[#03925D] ring-4 ring-[#03BE89]/20" : "border-[#002655]/15 focus-within:border-[#03925D]"
            }`}
          >
            <textarea
              dir="auto"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onPaste={(e) => {
                const imgs = Array.from(e.clipboardData.files).filter((f) => f.type.startsWith("image/"));
                if (imgs.length) {
                  e.preventDefault();
                  addFiles(imgs);
                }
              }}
              rows={7}
              placeholder="Paste text, or drop / paste a photo or a PDF here..."
              className="w-full rounded-t-2xl bg-transparent p-4 text-[15px] font-mono-data outline-none resize-y"
            />

            {files.length > 0 && (
              <div className="px-4 pb-3 flex flex-wrap gap-3">
                {files.map((f, i) => (
                  <div key={`${f.name}-${i}`} className="relative">
                    {f.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.preview} alt={f.name} className="h-20 w-20 rounded-xl object-cover border border-[#002655]/10" />
                    ) : (
                      <div className="h-20 w-36 rounded-xl border border-[#002655]/10 bg-[#F1F7F4] p-2.5 flex flex-col justify-between">
                        <FileText size={20} className="text-[#E5533D]" />
                        <p className="text-[11.5px] font-medium truncate" title={f.name}>
                          {f.name}
                        </p>
                        <p className="text-[10.5px] text-[#4B5D78]">
                          PDF · {f.sizeKb > 1024 ? `${(f.sizeKb / 1024).toFixed(1)} MB` : `${f.sizeKb} KB`}
                        </p>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setFiles((all) => all.filter((_, j) => j !== i))}
                      aria-label={`Remove ${f.name}`}
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-[#002655] text-white flex items-center justify-center cursor-pointer shadow"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#002655]/8 px-3 py-2.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={files.length >= MAX_FILES}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-medium text-[#037A4E] hover:bg-[#03BE89]/10 cursor-pointer disabled:opacity-40"
                >
                  <ImagePlus size={16} /> Photo
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={files.length >= MAX_FILES}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-medium text-[#037A4E] hover:bg-[#03BE89]/10 cursor-pointer disabled:opacity-40"
                >
                  <Upload size={16} /> PDF
                </button>
                <span className="hidden sm:inline text-[12px] text-[#4B5D78] ml-1">
                  up to {MAX_FILES} files · PDF max {MAX_PDF_MB} MB
                </span>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*,application/pdf"
                  multiple
                  hidden
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
              <button
                type="button"
                onClick={explain}
                disabled={!canSend}
                className="px-5 py-2 rounded-xl brand-gradient text-white text-[14.5px] font-semibold disabled:opacity-50 cursor-pointer hover:brightness-110"
              >
                {loading ? (files.length ? "Reading your files..." : "Reading...") : "Explain it"}
              </button>
            </div>
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={() => setText(EXAMPLE)}
              className="px-4 py-2 rounded-xl border border-[#002655]/15 bg-white text-[14px] cursor-pointer hover:border-[#002655]/30"
            >
              Try a Docker error
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-[#E5533D]/10 border border-[#E5533D]/40 text-[#B4441E] text-[14px] p-3">⚠️ {error}</p>
          )}
          {answer && (
            <div className="mt-6 rounded-2xl bg-white p-6 border border-[#002655]/10 text-[15px]">
              <AiText text={answer.reply} />
              {answer.sources && answer.sources.length > 0 && (
                <p className="mt-4 text-[13px] font-semibold text-[#037A4E]">Related lessons on Mo3allim:</p>
              )}
              <AiMetaLine meta={answer.meta} sources={answer.sources} onSource={openLesson} />
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
