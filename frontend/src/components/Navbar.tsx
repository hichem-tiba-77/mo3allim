"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Brand } from "@/components/Brand";
import { EXPO_EASE } from "./motion-primitives";

interface NavbarProps {
  onOpenEnroll: () => void;
}

const LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/roadmap", label: "My Roadmap" },
  { href: "/review", label: "Daily Review" },
  { href: "/explain", label: "Explain" },
  { href: "/ai-usage", label: "AI Engine" },
];

export function Navbar({ onOpenEnroll }: NavbarProps) {
  const { user, openAuthModal, logout } = useAuth();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => scrollY.on("change", (y) => setScrolled(y > 24)), [scrollY]);
  useEffect(() => setMobileOpen(false), [pathname]);

  const studioHref = user?.role === "teacher" ? "/studio/teacher" : "/studio/student";
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname?.startsWith(href));

  return (
    <motion.header
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EXPO_EASE }}
      className="fixed top-3 left-0 right-0 z-40 px-3 md:px-8"
    >
      <nav
        aria-label="Primary navigation"
        className={`mx-auto max-w-[1280px] flex items-center justify-between rounded-2xl px-4 md:px-5 py-2.5 transition-all duration-300 ${
          scrolled || mobileOpen
            ? "bg-white/90 backdrop-blur-md border border-[#002655]/10 shadow-[0_8px_30px_rgba(0,38,85,0.08)]"
            : "bg-white/60 backdrop-blur-sm border border-transparent"
        }`}
      >
        <Link href="/" aria-label="Mo3allim home" className="rounded-lg">
          <Brand size={34} />
        </Link>

        <div className="hidden lg:flex items-center gap-1 text-[14.5px] font-medium">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                isActive(l.href)
                  ? "bg-[#03BE89]/12 text-[#037A4E]"
                  : "text-[#002655] hover:bg-[#002655]/5"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href={studioHref}
                className="hidden sm:inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[14px] font-medium text-[#002655] hover:bg-[#002655]/5 transition-colors"
              >
                <span className="h-7 w-7 rounded-full brand-gradient text-white text-[12px] font-bold flex items-center justify-center">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                {user.role === "teacher" ? "Teacher studio" : "My space"}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden md:inline-flex rounded-xl px-3 py-2 text-[14px] text-[#4B5D78] hover:text-[#002655] hover:bg-[#002655]/5 cursor-pointer transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="rounded-xl px-3.5 py-2 text-[14px] font-medium text-[#002655] hover:bg-[#002655]/5 cursor-pointer transition-colors"
            >
              Sign in
            </button>
          )}

          {!user && (
            <button
              type="button"
              onClick={onOpenEnroll}
              className="hidden sm:inline-flex rounded-xl brand-gradient text-white px-4 py-2 text-[14px] font-semibold shadow-[0_6px_18px_rgba(3,146,93,0.35)] hover:brightness-110 cursor-pointer transition"
            >
              Start learning free
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden h-10 w-10 rounded-xl flex items-center justify-center text-[#002655] hover:bg-[#002655]/5 cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden mx-auto max-w-[1280px] mt-2 rounded-2xl bg-white border border-[#002655]/10 shadow-[0_12px_40px_rgba(0,38,85,0.12)] p-2">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`block px-4 py-3 rounded-xl text-[15px] font-medium ${
                isActive(l.href) ? "bg-[#03BE89]/12 text-[#037A4E]" : "text-[#002655] hover:bg-[#002655]/5"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {user && (
            <>
              <Link href={studioHref} className="block px-4 py-3 rounded-xl text-[15px] font-medium text-[#002655] hover:bg-[#002655]/5">
                {user.role === "teacher" ? "Teacher studio" : "My space"}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full text-left px-4 py-3 rounded-xl text-[15px] text-[#4B5D78] hover:bg-[#002655]/5 cursor-pointer"
              >
                Sign out
              </button>
            </>
          )}
        </div>
      )}
    </motion.header>
  );
}
