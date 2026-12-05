"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  GraduationCap,
  Languages,
  LifeBuoy,
  Map,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  BarChart3,
  ListChecks,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { FooterSection } from "@/components/FooterSection";
import { Brand } from "@/components/Brand";
import { GuideBubble } from "@/components/ai/GuideBubble";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } },
};

function price(p: number) {
  return p === 0 ? "Free" : `${p.toLocaleString("en-US")} DZD`;
}

export default function HomePage() {
  const router = useRouter();
  const { user, openAuthModal, courses } = useAuth();
  const footerRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const start = () => (user ? router.push("/courses") : openAuthModal());
  const anim = reduce ? {} : { initial: "hidden", whileInView: "show", viewport: { once: true, margin: "-60px" } };

  return (
    <div className="min-h-screen w-full bg-[#F7FAF9] text-[#002655]">
      <Navbar onOpenEnroll={start} />

      <main>
        {/* ───────────── Hero ───────────── */}
        <section className="relative overflow-hidden pt-32 md:pt-40 pb-20 md:pb-28 px-5 md:px-8">
          <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-[#03BE89]/15 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute top-60 -left-40 h-[420px] w-[420px] rounded-full bg-[#F2B711]/12 blur-3xl" />

          <div className="relative mx-auto max-w-[1200px] grid gap-14 lg:grid-cols-[1.05fr_0.95fr] items-center">
            <motion.div variants={fadeUp} {...(reduce ? {} : { initial: "hidden", animate: "show" })}>
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#002655]/10 px-3.5 py-1.5 text-[13px] font-medium text-[#037A4E] shadow-sm">
                <Sparkles size={14} /> AI tutoring built for Algerian IT students
              </span>
              <h1 className="mt-6 font-display text-[clamp(2.5rem,5.4vw,4.4rem)] leading-[1.03]">
                Learn IT with a tutor that <span className="brand-text-gradient">never lets you stay stuck.</span>
              </h1>
              <p className="mt-6 text-[18px] leading-relaxed text-[#4B5D78] max-w-[560px]">
                Courses taught in French, docs in English, nobody to ask at 2 a.m. Mo3allim gives every course an AI tutor
                that knows the lesson, notices when you&apos;re lost, and remembers your mistakes until you master them.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={start}
                  className="inline-flex items-center gap-2 rounded-xl brand-gradient text-white px-6 py-3.5 text-[15.5px] font-semibold shadow-[0_10px_28px_rgba(3,146,93,0.35)] hover:brightness-110 cursor-pointer transition"
                >
                  Start learning free <ArrowRight size={18} />
                </button>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#002655]/15 px-6 py-3.5 text-[15.5px] font-semibold hover:border-[#002655]/30 transition"
                >
                  Browse courses
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#4B5D78]">
                <span>✓ Free courses available</span>
                <span>✓ Pay in DZD with CIB / Edahabia</span>
                <span>✓ Ask in English, French or Darija</span>
              </div>
            </motion.div>

            {/* Product preview */}
            <motion.div
              variants={fadeUp}
              {...(reduce ? {} : { initial: "hidden", animate: "show", transition: { delay: 0.15 } })}
              className="relative"
            >
              <div className="rounded-3xl bg-white border border-[#002655]/10 shadow-[0_30px_80px_rgba(0,38,85,0.15)] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[12px] font-mono-data text-[#037A4E]">DOCKER FROM ZERO · LESSON 4</p>
                    <p className="font-display text-[19px]">Volumes: persisting data</p>
                  </div>
                  <span className="rounded-full bg-[#03BE89]/12 text-[#037A4E] text-[12px] font-semibold px-2.5 py-1">AI Tutor</span>
                </div>
                <div className="mt-4 rounded-2xl bg-[#001A3D] aspect-[16/8] flex items-center justify-center relative overflow-hidden">
                  <span className="h-14 w-14 rounded-full bg-[#F2B711] flex items-center justify-center text-[#002655] text-[20px] pl-1">▶</span>
                  <div className="absolute bottom-3 left-3 right-3 h-1.5 rounded-full bg-white/15">
                    <div className="h-full w-[58%] rounded-full bg-[#03BE89]" />
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border-2 border-[#03BE89]/40 bg-[#03BE89]/6 p-3.5">
                  <p className="text-[12px] font-mono-data text-[#037A4E]">🤖 Looks like you might be stuck at 3:42</p>
                  <p className="mt-1 text-[14px] leading-relaxed">
                    A container&apos;s files disappear when you delete it. A <b>volume</b> lives outside the container, so your
                    database survives. Clearer now?
                  </p>
                </div>
                <div className="mt-3 flex justify-end">
                  <p className="rounded-2xl rounded-br-sm bg-[#002655] text-white text-[14px] px-3.5 py-2.5 max-w-[80%]">
                    So -v pgdata:/var/lib/postgresql/data keeps my data?
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-6 -left-4 md:-left-8 rounded-2xl bg-white border border-[#002655]/10 shadow-[0_16px_40px_rgba(0,38,85,0.14)] px-4 py-3 flex items-center gap-3">
                <span className="h-11 w-11 rounded-full flex items-center justify-center font-display text-[15px]" style={{ background: "conic-gradient(#03BE89 280deg, #DCEEE6 0deg)" }}>
                  <span className="h-8 w-8 rounded-full bg-white flex items-center justify-center">78</span>
                </span>
                <div>
                  <p className="text-[13px] font-semibold">Teach-back score</p>
                  <p className="text-[12px] text-[#4B5D78]">1 gap saved to Daily Review</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ───────────── Problem ───────────── */}
        <section className="px-5 md:px-8 pb-20">
          <motion.div variants={fadeUp} {...anim} className="mx-auto max-w-[1200px] rounded-3xl bg-[#002655] text-white p-8 md:p-12 grid gap-8 md:grid-cols-3">
            {[
              { icon: Languages, t: "Three languages, one brain", d: "University in French, docs in English, thinking in Darija. Concepts get lost in translation." },
              { icon: LifeBuoy, t: "Stuck with nobody to ask", d: "Videos are passive. When you're lost at minute 3:42, you rewind, give up, and move on confused." },
              { icon: Map, t: "No clear path", d: "Web, DevOps, Cyber, Data... Without a roadmap, students jump between tutorials and never finish." },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t}>
                <span className="h-11 w-11 rounded-xl bg-white/10 flex items-center justify-center text-[#03BE89]">
                  <Icon size={22} />
                </span>
                <h3 className="mt-4 font-display text-[20px]">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">{d}</p>
              </div>
            ))}
          </motion.div>
        </section>

        {/* ───────────── Features ───────────── */}
        <section id="features" className="px-5 md:px-8 py-16 md:py-24">
          <div className="mx-auto max-w-[1200px]">
            <motion.div variants={fadeUp} {...anim} className="max-w-[680px]">
              <p className="text-[13px] font-semibold tracking-[0.12em] text-[#037A4E] uppercase">What makes Mo3allim different</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] leading-tight">
                Not a chatbot next to a video. A tutor inside your course.
              </h2>
              <p className="mt-4 text-[17px] text-[#4B5D78]">
                A generic AI waits for your question and forgets you. Mo3allim knows the lesson you&apos;re on, acts before you
                ask, and keeps track of what you haven&apos;t understood yet.
              </p>
            </motion.div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: MessageSquareText, t: "A tutor for every lesson", d: "Ask anything. The AI answers from the teacher's own lesson, with examples and a quick check question.", tag: "Course page" },
                { icon: RotateCcw, t: "Help before you ask", d: "Rewind twice or pause too long and the tutor steps in with an explanation of that exact part.", tag: "Smart video" },
                { icon: GraduationCap, t: "Teach it back", d: "Explain the lesson to Sami, an AI beginner. Get a score, the gaps you missed, and what you got wrong.", tag: "Learn by teaching" },
                { icon: BrainCircuit, t: "It remembers your mistakes", d: "Every wrong answer becomes a weak point. The tutor brings it up, and the Daily Review drills it until it sticks.", tag: "Spaced repetition" },
                { icon: Map, t: "Your personal roadmap", d: "Tell us your level, skills, goal and free time. Get a step-by-step path linked to real courses.", tag: "After sign-up" },
                { icon: Sparkles, t: "Explain it simply", d: "Paste an error message, English docs or a French course paragraph and get a clear, step-by-step explanation.", tag: "Any content" },
              ].map(({ icon: Icon, t, d, tag }) => (
                <motion.div
                  key={t}
                  variants={fadeUp}
                  {...anim}
                  className="group rounded-2xl bg-white border border-[#002655]/8 p-6 shadow-[0_1px_2px_rgba(0,38,85,0.04)] hover:shadow-[0_16px_40px_rgba(0,38,85,0.10)] hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="h-11 w-11 rounded-xl brand-gradient text-white flex items-center justify-center">
                      <Icon size={21} />
                    </span>
                    <span className="text-[11.5px] font-semibold text-[#4B5D78] bg-[#F1F7F4] rounded-full px-2.5 py-1">{tag}</span>
                  </div>
                  <h3 className="mt-5 font-display text-[19px]">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#4B5D78]">{d}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── How it works ───────────── */}
        <section className="px-5 md:px-8 py-16 md:py-20 bg-white border-y border-[#002655]/8">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="font-display text-[clamp(1.8rem,3vw,2.5rem)] text-center">Your learning loop</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-4">
              {[
                ["1", "Get your roadmap", "Answer 4 questions, get a path."],
                ["2", "Learn with the tutor", "Watch, ask, get unstuck instantly."],
                ["3", "Prove you understood", "Quiz, code exercise, teach it back."],
                ["4", "Fix your weak points", "5 minutes of Daily Review a day."],
              ].map(([n, t, d], i) => (
                <div key={n} className="relative text-center">
                  {i < 3 && <div aria-hidden className="hidden md:block absolute top-6 left-[60%] w-[80%] border-t-2 border-dashed border-[#03BE89]/40" />}
                  <span className="relative mx-auto h-12 w-12 rounded-full bg-[#F2B711] text-[#002655] font-display text-[20px] flex items-center justify-center">
                    {n}
                  </span>
                  <h3 className="mt-4 font-display text-[18px]">{t}</h3>
                  <p className="mt-1 text-[14.5px] text-[#4B5D78]">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Courses ───────────── */}
        <section className="px-5 md:px-8 py-16 md:py-24">
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[13px] font-semibold tracking-[0.12em] text-[#037A4E] uppercase">Popular courses</p>
                <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)]">Start with the essentials</h2>
              </div>
              <Link href="/courses" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#037A4E] hover:gap-2.5 transition-all">
                All courses <ArrowRight size={16} />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  href={`/courses/${c.id}`}
                  className="group rounded-2xl bg-white border border-[#002655]/8 p-6 flex flex-col shadow-[0_1px_2px_rgba(0,38,85,0.04)] hover:shadow-[0_16px_40px_rgba(0,38,85,0.10)] hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex items-center gap-2 text-[12px] font-semibold">
                    <span className="rounded-full bg-[#002655]/6 px-2.5 py-1">{c.track ?? "IT"}</span>
                    <span className="rounded-full bg-[#002655]/6 px-2.5 py-1 capitalize">{c.level}</span>
                  </div>
                  <h3 className="mt-4 font-display text-[20px] leading-snug group-hover:text-[#037A4E] transition-colors">{c.title}</h3>
                  <p className="mt-2 text-[14.5px] text-[#4B5D78] line-clamp-3 flex-1">{c.description}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className={`font-display text-[17px] ${c.price === 0 ? "text-[#037A4E]" : ""}`}>{price(c.price)}</span>
                    <span className="text-[13px] text-[#4B5D78]">🤖 AI tutor included</span>
                  </div>
                </Link>
              ))}
              {courses.length === 0 && (
                <p className="text-[15px] text-[#4B5D78]">Courses are loading. Make sure the backend is running on port 8000.</p>
              )}
            </div>
          </div>
        </section>

        {/* ───────────── Teachers ───────────── */}
        <section className="px-5 md:px-8 pb-16 md:pb-24">
          <div className="mx-auto max-w-[1200px] rounded-3xl bg-white border border-[#002655]/8 p-8 md:p-12 grid gap-10 lg:grid-cols-2 items-center">
            <div>
              <p className="text-[13px] font-semibold tracking-[0.12em] text-[#037A4E] uppercase">For teachers</p>
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)] leading-tight">Teach once. See exactly where students get stuck.</h2>
              <p className="mt-4 text-[16.5px] text-[#4B5D78]">
                Upload your lessons and set your price in DZD. The AI tutor answers students 24/7 from your content, and
                shows you which lessons confuse them most.
              </p>
            </div>
            <div className="grid gap-4">
              {[
                { icon: ListChecks, t: "Generate quizzes with AI", d: "One click drafts multiple-choice questions from your lessons. Review and save." },
                { icon: BarChart3, t: "\"Where students get stuck\"", d: "Every tutor question and every detected rewind, counted per lesson." },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="flex gap-4 rounded-2xl bg-[#F1F7F4] p-5">
                  <span className="h-11 w-11 shrink-0 rounded-xl bg-[#002655] text-[#F2B711] flex items-center justify-center">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-display text-[17px]">{t}</h3>
                    <p className="mt-1 text-[14.5px] text-[#4B5D78]">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── CTA ───────────── */}
        <section className="px-5 md:px-8 pb-24">
          <div className="relative overflow-hidden mx-auto max-w-[1200px] rounded-3xl bg-[#002655] px-8 py-14 md:p-16 text-center text-white">
            <div aria-hidden className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#03BE89]/25 blur-3xl" />
            <div aria-hidden className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F2B711]/20 blur-3xl" />
            <div className="relative">
              <Brand size={48} light />
              <h2 className="mt-6 font-display text-[clamp(1.9rem,3.4vw,2.8rem)]">Learn · Build · Grow</h2>
              <p className="mt-3 text-[17px] text-white/75 max-w-[560px] mx-auto">
                Start with a free course today. Your AI tutor is waiting inside every lesson.
              </p>
              <button
                type="button"
                onClick={start}
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#F2B711] text-[#002655] px-7 py-3.5 text-[16px] font-bold hover:brightness-105 cursor-pointer transition"
              >
                Create my free account <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <FooterSection footerRef={footerRef} onOpenEnroll={start} />
      <GuideBubble />
    </div>
  );
}
