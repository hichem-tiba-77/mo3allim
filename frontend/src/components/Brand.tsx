import React from "react";

/** Mo3allim logo: mark image + wordmark (the "3" in brand green, as in the logo). */
export function Brand({ size = 34, showText = true, light = false }: { size?: number; showText?: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.png" alt="Mo3allim" width={size} height={size} className="shrink-0" style={{ width: size, height: size }} />
      {showText && (
        <span
          className={`font-display font-bold tracking-[0.02em] leading-none ${light ? "text-white" : "text-[#002655]"}`}
          style={{ fontSize: size * 0.6 }}
        >
          MO<span className="text-[#03BE89]">3</span>ALLIM
        </span>
      )}
    </span>
  );
}
