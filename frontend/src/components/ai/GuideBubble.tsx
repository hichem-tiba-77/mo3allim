"use client";

import React, { useState } from "react";
import { ChatBox } from "@/components/ai/ChatBox";

/** Floating help bubble on every page (AI mode "guide", knows the course catalog). */
export function GuideBubble() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div className="w-[min(380px,calc(100vw-2.5rem))] rounded-2xl bg-[#FFFFFF] border border-[#002655]/15 shadow-[0_24px_60px_rgba(0,38,85,0.25)] p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display text-[18px] text-[#002655]">Mo3allim Guide</p>
              <p className="font-mono-data text-[11px] text-[#4B5D78]">What to learn next? How to pay? Just ask.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#4B5D78] hover:text-[#002655] text-[20px] cursor-pointer"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <ChatBox
            mode="guide"
            className="h-[380px]"
            suggestions={["I'm in L2 and want to start DevOps, where do I begin?", "Are there free courses?", "How do I pay with Edahabia?"]}
          />
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-14 w-14 rounded-full bg-[#037A4E] text-[#F1F7F4] text-[24px] shadow-[0_12px_32px_rgba(3,122,78,0.45)] hover:bg-[#002655] transition-colors cursor-pointer"
        aria-label="Open AI guide"
      >
        {open ? "×" : "💬"}
      </button>
    </div>
  );
}
