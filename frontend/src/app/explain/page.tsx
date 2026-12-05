"use client";

import React, { useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/context/AuthContext";
import { ai } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";

const EXAMPLE =
  "docker: Error response from daemon: driver failed programming external connectivity on endpoint web: Bind for 0.0.0.0:8080 failed: port is already allocated.";

export default function ExplainPage() {
  const { user, openAuthModal } = useAuth();
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const explain = async () => {
    if (!user) return openAuthModal();
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      setAnswer(await ai.ask({ mode: "explain", message: text }));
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
          <p className="font-mono-data text-[12px] text-[#1E4AA0]">AI · Explain in Darija</p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">Fhemni b Darija</h1>
          <p className="text-[16px] text-[#4A5672] mt-2">
            Colli doc b l&apos;English, cours b le Français, wla error message, w Ostad yfahmhoulek b Darija.
          </p>

          <textarea
            dir="auto"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            placeholder="Paste documentation, an error message, a terminal output..."
            className="mt-6 w-full rounded-2xl border border-[#13213D]/20 bg-[#FFFAF0] p-4 text-[15px] font-mono-data outline-none focus:border-[#1E4AA0]"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={explain}
              disabled={loading || !text.trim()}
              className="px-5 py-2.5 rounded-full bg-[#1E4AA0] text-[#F7F2E7] text-[15px] disabled:opacity-50 cursor-pointer hover:bg-[#13213D]"
            >
              {loading ? "Ostad y9ra..." : "✨ Explain in Darija"}
            </button>
            <button
              type="button"
              onClick={() => setText(EXAMPLE)}
              className="px-5 py-2.5 rounded-full border border-[#13213D]/20 text-[15px] cursor-pointer hover:bg-[#E9DFCC]"
            >
              Try a Docker error
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-[#E2683C]/10 border border-[#E2683C]/40 text-[#B4441E] text-[14px] p-3">
              ⚠️ {error}
            </p>
          )}
          {answer && (
            <div className="mt-6 paper-surface rounded-2xl p-6 border border-[#13213D]/14 text-[15px]">
              <AiText text={answer} />
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
