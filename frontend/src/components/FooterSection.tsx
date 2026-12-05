"use client";

import React from "react";
import Link from "next/link";
import { Brand } from "@/components/Brand";

interface FooterSectionProps {
  footerRef: React.RefObject<HTMLElement | null>;
  onOpenEnroll: () => void;
}

export function FooterSection({ footerRef, onOpenEnroll }: FooterSectionProps) {
  return (
    <footer ref={footerRef} className="mt-auto bg-[#001A3D] text-white/80">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8 py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Brand size={38} light />
          <p className="mt-4 text-[14.5px] leading-relaxed max-w-[320px] text-white/65">
            IT courses for Algerian students, with an AI tutor inside every lesson. Learn · Build · Grow.
          </p>
          <button
            type="button"
            onClick={onOpenEnroll}
            className="mt-5 rounded-xl bg-[#03BE89] text-[#002655] px-4 py-2.5 text-[14px] font-semibold hover:brightness-110 cursor-pointer transition"
          >
            Start learning free
          </button>
        </div>
        <FooterCol title="Learn" links={[["/courses", "All courses"], ["/roadmap", "My roadmap"], ["/review", "Daily review"], ["/explain", "Explain it simply"]]} />
        <FooterCol title="Tracks" links={[["/courses", "DevOps"], ["/courses", "Web"], ["/courses", "Networking"]]} />
        <FooterCol title="Teach" links={[["/studio/teacher", "Teacher studio"], ["/studio/teacher", "AI quiz generator"], ["/studio/teacher", "Student insights"], ["/ai-usage", "AI tokens & cost"]]} />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1200px] px-5 md:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-white/50">
          <p>© 2026 Mo3allim. Made in Algeria for Algerian students.</p>
          <p>Payments in DZD · CIB · Edahabia</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white">{title}</p>
      <ul className="mt-4 space-y-2.5 text-[14.5px]">
        {links.map(([href, label]) => (
          <li key={label}>
            <Link href={href} className="hover:text-[#03BE89] transition-colors">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
