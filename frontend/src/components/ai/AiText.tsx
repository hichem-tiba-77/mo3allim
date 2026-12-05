"use client";

import React from "react";

const ARABIC = /[؀-ۿ]/;

/**
 * Renders AI text: ```code blocks```, ### headings, - and 1. lists, **bold**, `inline code`.
 * Each line gets its own direction: Darija (Arabic script) lines are right-to-left with the Arabic font,
 * code and Latin lines stay left-to-right.
 */
export function AiText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/```(?:[a-zA-Z0-9_-]+)?\n?/);

  return (
    <div className={`break-words leading-[1.6] ${className}`}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <pre
            key={i}
            dir="ltr"
            className="my-2 rounded-lg bg-[#001A3D] text-[#F1F7F4] text-[12.5px] p-3 overflow-x-auto font-mono-data text-left"
          >
            {part.trimEnd()}
          </pre>
        ) : (
          <React.Fragment key={i}>{renderLines(part)}</React.Fragment>
        )
      )}
    </div>
  );
}

function renderLines(text: string) {
  const lines = text.replace(/^\n+|\n+$/g, "").split("\n");
  return lines.map((raw, i) => {
    const line = raw.trimEnd();
    if (line.trim() === "") return <div key={i} className="h-2" />;
    const arabic = ARABIC.test(line);
    const base = arabic ? "text-arabic" : "";

    const heading = line.match(/^\s*#{1,4}\s+(.*)$/);
    if (heading) {
      return (
        <p key={i} dir="auto" className={`${base} font-semibold mt-2 mb-0.5`}>
          {renderInline(heading[1])}
        </p>
      );
    }
    const item = line.match(/^(\s*)([-*•]|\d+[.)])\s+(.*)$/);
    if (item) {
      const marker = /\d/.test(item[2]) ? item[2].replace(")", ".") : "•";
      return (
        <div key={i} dir="auto" className={`${base} flex gap-2 ${item[1].length >= 2 ? "ms-5" : ""}`}>
          <span className="shrink-0 text-[#037A4E] font-semibold">{marker}</span>
          <span className="min-w-0">{renderInline(item[3])}</span>
        </div>
      );
    }
    return (
      <p key={i} dir="auto" className={base}>
        {renderInline(line)}
      </p>
    );
  });
}

function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((chunk, i) => {
    if (chunk.startsWith("**") && chunk.endsWith("**")) return <strong key={i}>{chunk.slice(2, -2)}</strong>;
    if (chunk.startsWith("`") && chunk.endsWith("`"))
      return (
        <code key={i} dir="ltr" className="px-1 rounded bg-[#002655]/10 font-mono-data text-[0.88em] [unicode-bidi:isolate]">
          {chunk.slice(1, -1)}
        </code>
      );
    return <React.Fragment key={i}>{chunk}</React.Fragment>;
  });
}
