"use client";

import React from "react";
import { AiMeta, AiSource } from "@/lib/ai";

/** Under each AI answer: which model the router picked, tokens, cost, adaptation, and RAG sources. */
export function AiMetaLine({ meta, sources, onSource }: { meta?: AiMeta; sources?: AiSource[]; onSource?: (s: AiSource) => void }) {
  if (!meta && !sources?.length) return null;
  const lite = meta?.model.includes("lite");
  return (
    <div className="mt-1.5 space-y-1">
      {sources && sources.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {sources.map((s) => (
            <button
              key={s.video_id}
              type="button"
              onClick={() => onSource?.(s)}
              title={`${s.course_title} › ${s.lesson}`}
              className="text-[11.5px] px-2 py-0.5 rounded-full bg-[#03BE89]/12 text-[#037A4E] font-medium hover:bg-[#03BE89]/25 cursor-pointer"
            >
              📍 {s.lesson.replace(/^\d+\s*·\s*/, "")}
            </button>
          ))}
        </div>
      )}
      {meta && (
        <p className="font-mono-data text-[10.5px] text-[#4B5D78] flex flex-wrap gap-x-2">
          <span className={meta.cached ? "text-[#037A4E]" : lite ? "text-[#03925D]" : "text-[#002655]"}>
            {meta.cached ? "💾 cached" : lite ? "⚡ lite" : "🧠 full"}
          </span>
          <span>{meta.cached ? "0 tokens" : `${meta.prompt_tokens + meta.output_tokens} tokens`}</span>
          <span>{meta.latency_ms < 1000 ? `${meta.latency_ms}ms` : `${(meta.latency_ms / 1000).toFixed(1)}s`}</span>
          <span>${meta.cost_usd.toFixed(5)}</span>
          <span className="opacity-70">· {meta.reason}</span>
          {meta.adapted?.map((a) => (
            <span key={a} className="text-[#B4441E]">🎯 {a}</span>
          ))}
        </p>
      )}
    </div>
  );
}
