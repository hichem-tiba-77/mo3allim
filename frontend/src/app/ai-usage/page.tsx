"use client";

import React, { useCallback, useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/context/AuthContext";
import { ai, UsageStats } from "@/lib/ai";

const MODEL_COLOR: Record<string, string> = { cache: "#03BE89" };
const colorFor = (m: string) => MODEL_COLOR[m] ?? (m.includes("lite") ? "#F2B711" : "#002655");
const usd = (n: number) => `$${Number(n).toFixed(n < 0.01 ? 5 : 3)}`;
const num = (n: number) => Number(n).toLocaleString("en-US");

function Kpi({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 border ${accent ? "brand-gradient text-white border-transparent" : "bg-white border-[#002655]/8"}`}>
      <p className={`text-[12.5px] font-semibold ${accent ? "text-white/85" : "text-[#4B5D78]"}`}>{label}</p>
      <p className="mt-1 font-display text-[30px] leading-none">{value}</p>
      {sub && <p className={`mt-2 text-[12.5px] ${accent ? "text-white/80" : "text-[#4B5D78]"}`}>{sub}</p>}
    </div>
  );
}

export default function AiUsagePage() {
  const { user, openAuthModal } = useAuth();
  const [d, setD] = useState<UsageStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    ai.usage().then(setD).catch((e) => setError((e as Error).message));
  }, []);
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const maxModelCalls = Math.max(1, ...(d?.by_model.map((m) => Number(m.calls)) ?? [1]));
  const maxModeTokens = Math.max(1, ...(d?.by_mode.map((m) => Number(m.tokens)) ?? [1]));

  return (
    <SiteShell>
      <section className="pt-32 pb-24 px-5 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-semibold tracking-[0.12em] text-[#037A4E] uppercase">AI engine · live</p>
              <h1 className="mt-2 font-display text-[clamp(2.2rem,4.4vw,3.4rem)] leading-tight">Tokens &amp; cost dashboard</h1>
              <p className="mt-2 text-[16px] text-[#4B5D78] max-w-[640px]">
                Every AI request is routed to the cheapest model that can handle it, answered from cache when possible, and
                given only the course excerpts it needs. Here is what that costs.
              </p>
            </div>
            {user && (
              <button type="button" onClick={load} className="rounded-xl border border-[#002655]/15 bg-white px-4 py-2 text-[14px] font-semibold cursor-pointer hover:border-[#002655]/30">
                ↻ Refresh
              </button>
            )}
          </div>

          {/* Pipeline */}
          <div className="mt-8 flex flex-wrap items-center gap-2 text-[13px] font-semibold">
            {["💾 Cache", "🔀 Smart router", "📚 RAG context (top 3 chunks)", "🎯 Adaptive prompt", "🤖 Gemini", "📊 Token log"].map((s, i, a) => (
              <React.Fragment key={s}>
                <span className="rounded-full bg-white border border-[#002655]/10 px-3 py-1.5">{s}</span>
                {i < a.length - 1 && <span className="text-[#03925D]">→</span>}
              </React.Fragment>
            ))}
          </div>

          {!user && (
            <button type="button" onClick={openAuthModal} className="mt-8 rounded-xl brand-gradient text-white px-5 py-3 font-semibold cursor-pointer">
              Sign in to see the dashboard
            </button>
          )}
          {error && <p className="mt-6 rounded-xl bg-[#E5533D]/10 border border-[#E5533D]/40 text-[#B4441E] p-3 text-[14px]">⚠️ {error}</p>}

          {d && (
            <>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Kpi accent label="Saved vs. always using the big model" value={`${d.savings_pct}%`} sub={`${usd(d.cost_usd)} spent instead of ${usd(d.baseline_cost_usd)}`} />
                <Kpi label="Cost per student / month" value={`${d.cost_per_student_month_dzd} DZD`} sub={`at the current usage rate · 1 USD = ${d.usd_to_dzd} DZD`} />
                <Kpi label="Requests on the lite model" value={`${d.lite_pct}%`} sub={`cache hits: ${d.cache_hit_pct}% (0 tokens)`} />
                <Kpi label="AI requests" value={num(d.calls)} sub={`${num(d.prompt_tokens)} in · ${num(d.output_tokens)} out · avg ${(d.avg_latency_ms / 1000).toFixed(1)}s`} />
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl bg-white border border-[#002655]/8 p-6">
                  <h2 className="font-display text-[20px]">Router decisions</h2>
                  <p className="text-[13px] text-[#4B5D78]">Requests per model</p>
                  <div className="mt-5 space-y-4">
                    {d.by_model.map((m) => (
                      <div key={m.model}>
                        <div className="flex justify-between text-[13.5px]">
                          <span className="font-medium">{m.model === "cache" ? "💾 Cache (no model call)" : m.model}</span>
                          <span className="font-mono-data text-[12.5px] text-[#4B5D78]">
                            {m.calls} req · {num(Number(m.tokens))} tok · {usd(Number(m.cost))}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 rounded-full bg-[#F1F7F4]">
                          <div className="h-full rounded-full" style={{ width: `${(Number(m.calls) / maxModelCalls) * 100}%`, background: colorFor(m.model) }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6">
                    <p className="text-[13px] text-[#4B5D78]">Spent vs. baseline</p>
                    <div className="mt-2 space-y-2 text-[12.5px]">
                      {[
                        ["With Mo3allim engine", d.cost_usd, "#03925D"],
                        ["Always big model, no cache", d.baseline_cost_usd, "#E5533D"],
                      ].map(([l, v, c]) => (
                        <div key={l as string}>
                          <div className="flex justify-between"><span>{l as string}</span><span className="font-mono-data">{usd(v as number)}</span></div>
                          <div className="mt-1 h-2.5 rounded-full bg-[#F1F7F4]">
                            <div className="h-full rounded-full" style={{ width: `${d.baseline_cost_usd ? ((v as number) / d.baseline_cost_usd) * 100 : 0}%`, background: c as string }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#002655]/8 p-6">
                  <h2 className="font-display text-[20px]">Tokens by feature</h2>
                  <p className="text-[13px] text-[#4B5D78]">Where the budget goes</p>
                  <div className="mt-5 space-y-3">
                    {d.by_mode.map((m) => (
                      <div key={m.mode} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 text-[13px]">
                        <span className="font-medium capitalize">{m.mode.replace("_", " ")}</span>
                        <div className="h-2.5 rounded-full bg-[#F1F7F4]">
                          <div className="h-full rounded-full bg-[#002655]" style={{ width: `${(Number(m.tokens) / maxModeTokens) * 100}%` }} />
                        </div>
                        <span className="font-mono-data text-[12px] text-[#4B5D78] w-[150px] text-right">
                          {m.calls} req · {num(Number(m.tokens))} tok{Number(m.cached) > 0 ? ` · ${m.cached} cached` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-white border border-[#002655]/8 p-6 overflow-x-auto">
                <h2 className="font-display text-[20px]">Latest requests</h2>
                <table className="mt-4 w-full text-[13px] min-w-[720px]">
                  <thead>
                    <tr className="text-left text-[#4B5D78] text-[12px]">
                      <th className="pb-2 font-semibold">Feature</th>
                      <th className="pb-2 font-semibold">Model</th>
                      <th className="pb-2 font-semibold">Why</th>
                      <th className="pb-2 font-semibold text-right">Tokens</th>
                      <th className="pb-2 font-semibold text-right">Latency</th>
                      <th className="pb-2 font-semibold text-right">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.recent.map((r, i) => (
                      <tr key={i} className="border-t border-[#002655]/8">
                        <td className="py-2 capitalize">{r.mode.replace("_", " ")}</td>
                        <td className="py-2">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full" style={{ background: colorFor(r.model) }} />
                            {r.model}
                          </span>
                        </td>
                        <td className="py-2 text-[#4B5D78]">{r.route_reason}</td>
                        <td className="py-2 text-right font-mono-data">{num(r.prompt_tokens + r.output_tokens)}</td>
                        <td className="py-2 text-right font-mono-data">{r.latency_ms}ms</td>
                        <td className="py-2 text-right font-mono-data">{usd(Number(r.cost_usd))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 text-[12px] text-[#4B5D78]">
                  Prices per 1M tokens are set in backend config/services.php (gemini.prices). Check Google&apos;s pricing page before quoting numbers.
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
