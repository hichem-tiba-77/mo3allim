"use client";

import React from "react";

/** Renders AI text: ```code blocks```, **bold**, `inline code`, line breaks. dir="auto" for Darija in Arabic script. */
export function AiText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/```(?:[a-zA-Z0-9_-]+)?\n?/);

  return (
    <div dir="auto" className={`whitespace-pre-wrap break-words leading-[1.6] ${className}`}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <pre
            key={i}
            dir="ltr"
            className="my-2 rounded-lg bg-[#0D1C3B] text-[#F7F2E7] text-[12.5px] p-3 overflow-x-auto font-mono-data"
          >
            {part.trimEnd()}
          </pre>
        ) : (
          <span key={i}>{renderInline(part)}</span>
        )
      )}
    </div>
  );
}

function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((chunk, i) => {
    if (chunk.startsWith("**") && chunk.endsWith("**")) return <strong key={i}>{chunk.slice(2, -2)}</strong>;
    if (chunk.startsWith("`") && chunk.endsWith("`"))
      return (
        <code key={i} dir="ltr" className="px-1 rounded bg-[#13213D]/10 font-mono-data text-[0.92em]">
          {chunk.slice(1, -1)}
        </code>
      );
    return <React.Fragment key={i}>{chunk}</React.Fragment>;
  });
}
