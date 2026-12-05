"use client";

import React, { useState } from "react";
import { ChatBox } from "@/components/ai/ChatBox";

/** Floating help bubble on every page (AI mode "guide", knows the course catalog). */
export function GuideBubble() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div className="w-[min(380px,calc(100vw-2.5rem))] rounded-2xl bg-[#FFFAF0] border border-[#13213D]/15 shadow-[0_24px_60px_rgba(19,33,61,0.25)] p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display text-[18px] text-[#13213D]">Guide AI</p>
              <p className="font-mono-data text-[11px] text-[#4A5672]">Wach n9ra? Kifach nkhles? Sa9sini.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#4A5672] hover:text-[#13213D] text-[20px] cursor-pointer"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <ChatBox
            mode="guide"
            className="h-[380px]"
            suggestions={["Rani L2, nheb nebda DevOps, wach n9ra?", "Kayen des cours gratuits?", "Kifach nkhles b Edahabia?"]}
          />
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-14 w-14 rounded-full bg-[#1E4AA0] text-[#F7F2E7] text-[24px] shadow-[0_12px_32px_rgba(30,74,160,0.45)] hover:bg-[#13213D] transition-colors cursor-pointer"
        aria-label="Open AI guide"
      >
        {open ? "×" : "💬"}
      </button>
    </div>
  );
}
