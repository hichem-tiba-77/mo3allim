"use client";

import React, { useEffect, useRef, useState } from "react";
import { ai } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";

function fmt(secs: number) {
  const s = Math.max(0, Math.floor(secs));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

/**
 * Video player that notices confusion before the student asks:
 * 2 rewinds within 90s, or a pause longer than 20s, triggers a proactive Darija explanation
 * of that moment of the lesson (AI mode "nudge"). Also logged for the teacher's "stuck" table.
 */
export function SmartVideo({
  src,
  courseId,
  videoId,
  onAskMore,
}: {
  src: string;
  courseId: number;
  videoId: number;
  onAskMore?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const lastTime = useRef(0);
  const rewinds = useRef<number[]>([]);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);

  const [nudge, setNudge] = useState<{ text: string | null; at: string; error?: string } | null>(null);

  useEffect(() => {
    // New lesson: reset the detector.
    lastTime.current = 0;
    rewinds.current = [];
    fired.current = false;
    setNudge(null);
    return () => {
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
    };
  }, [videoId]);

  const trigger = async (signal: string) => {
    const v = ref.current;
    if (!v || fired.current) return;
    fired.current = true;
    const at = fmt(v.currentTime);
    const pct = v.duration ? Math.round((v.currentTime / v.duration) * 100) : 50;
    setNudge({ text: null, at });
    try {
      const text = await ai.nudge(videoId, courseId, { signal, at, position_pct: pct });
      setNudge({ text, at });
    } catch (e) {
      setNudge({ text: null, at, error: (e as Error).message });
    }
  };

  const onTimeUpdate = () => {
    const v = ref.current;
    if (v && !v.seeking) lastTime.current = v.currentTime;
  };

  const onSeeking = () => {
    const v = ref.current;
    if (!v) return;
    if (v.currentTime < lastTime.current - 1.5) {
      const now = Date.now();
      rewinds.current = [...rewinds.current.filter((t) => now - t < 90_000), now];
      if (rewinds.current.length >= 2) trigger(`rewound the video ${rewinds.current.length} times`);
    }
  };

  const onPause = () => {
    const v = ref.current;
    if (!v || v.ended) return;
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
    pauseTimer.current = setTimeout(() => {
      if (ref.current?.paused && !ref.current.ended) trigger("paused the video for a long time");
    }, 20_000);
  };

  const onPlay = () => {
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
  };

  return (
    <div>
      <div className="relative rounded-xl overflow-hidden bg-[#0D1C3B] aspect-video">
        <video
          ref={ref}
          key={src}
          src={src}
          controls
          playsInline
          className="w-full h-full object-cover"
          onTimeUpdate={onTimeUpdate}
          onSeeking={onSeeking}
          onPause={onPause}
          onPlay={onPlay}
        />
        {!nudge && (
          <button
            type="button"
            onClick={() => {
              fired.current = false;
              trigger("clicked \"I'm lost here\"");
            }}
            className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-[#FFFAF0]/90 text-[#13213D] text-[12.5px] font-medium hover:bg-[#F4B63F] cursor-pointer transition-colors"
          >
            😕 Rani ma fhamtch hna
          </button>
        )}
      </div>

      {nudge && (
        <div className="mt-4 rounded-2xl border-2 border-[#1E4AA0]/40 bg-[#FFFAF0] p-4 shadow-[0_12px_32px_rgba(30,74,160,0.15)]">
          <div className="flex items-center justify-between gap-3 mb-2">
            <p className="font-mono-data text-[12px] text-[#1E4AA0]">
              🤖 Ostad noticed you might be stuck at {nudge.at}
            </p>
            <button
              type="button"
              onClick={() => setNudge(null)}
              className="text-[#4A5672] hover:text-[#13213D] text-[18px] cursor-pointer"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
          {!nudge.text && !nudge.error && (
            <p className="text-[14px] text-[#4A5672] font-mono-data animate-pulse">Ostad ychouf wach fatek...</p>
          )}
          {nudge.error && <p className="text-[13px] text-[#B4441E]">⚠️ {nudge.error}</p>}
          {nudge.text && (
            <>
              <AiText text={nudge.text} className="text-[15px]" />
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setNudge(null)}
                  className="px-4 py-1.5 rounded-full bg-[#2E8B57] text-[#FFFAF0] text-[13px] cursor-pointer"
                >
                  👍 Fhamt, merci
                </button>
                {onAskMore && (
                  <button
                    type="button"
                    onClick={() => {
                      setNudge(null);
                      onAskMore();
                    }}
                    className="px-4 py-1.5 rounded-full border border-[#1E4AA0]/40 text-[#1E4AA0] text-[13px] cursor-pointer hover:bg-[#1E4AA0] hover:text-[#F7F2E7]"
                  >
                    💬 Sa9si Ostad aktar
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
