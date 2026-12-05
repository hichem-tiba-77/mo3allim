"use client";

import React, { useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/context/AuthContext";
import { ai, AiAnswer } from "@/lib/ai";
import { AiMetaLine } from "@/components/ai/AiMetaLine";
import { openLesson } from "@/components/ai/ChatBox";
import { AiText } from "@/components/ai/AiText";

const EXAMPLE =
  "docker: Error response from daemon: driver failed programming external connectivity on endpoint web: Bind for 0.0.0.0:8080 failed: port is already allocated.";

export default function ExplainPage() {
  const { user, openAuthModal } = useAuth();
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState<AiAnswer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const explain = async () => {
    if (!user) return openAuthModal();
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      setAnswer(await ai.askFull({ mode: "explain", message: text }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteShell>
      <section className="pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[920px]">
          <p className="font-mono-data text-[12px] text-[#037A4E]">AI · Explain it simply</p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">Explain it simply</h1>
          <p className="text-[16px] text-[#4B5D78] mt-2">
            Paste documentation, a French course paragraph, or an error message. The AI tutor breaks it down step by step and points you to the right course.
          </p>

          <textarea
            dir="auto"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            placeholder="Paste documentation, an error message, a terminal output..."
            className="mt-6 w-full rounded-2xl border border-[#002655]/20 bg-[#FFFFFF] p-4 text-[15px] font-mono-data outline-none focus:border-[#037A4E]"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={explain}
              disabled={loading || !text.trim()}
              className="px-5 py-2.5 rounded-full bg-[#037A4E] text-[#F1F7F4] text-[15px] disabled:opacity-50 cursor-pointer hover:bg-[#002655]"
            >
              {loading ? "Reading..." : "✨ Explain it"}
            </button>
            <button
              type="button"
              onClick={() => setText(EXAMPLE)}
              className="px-5 py-2.5 rounded-full border border-[#002655]/20 text-[15px] cursor-pointer hover:bg-[#DCEEE6]"
            >
              Try a Docker error
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-[#E5533D]/10 border border-[#E5533D]/40 text-[#B4441E] text-[14px] p-3">
              ⚠️ {error}
            </p>
          )}
          {answer && (
            <div className="mt-6 paper-surface rounded-2xl p-6 border border-[#002655]/14 text-[15px]">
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
