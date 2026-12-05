"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/lib/api";
import { EXPO_EASE } from "./motion-primitives";

export function AuthModal() {
  const { authModalOpen, closeAuthModal, login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<UserRole>("client");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (mode === "login") {
        await login(cleanEmail, password);
      } else {
        await register({
          name: name.trim(),
          email: cleanEmail,
          password,
          password_confirmation: passwordConfirmation,
          role,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoRole: UserRole) => {
    setMode("login");
    setError(null);
    if (demoRole === "client") {
      setEmail("student@demo.dz");
      setPassword("password");
    } else {
      setEmail("teacher@demo.dz");
      setPassword("password");
    }
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or create an account"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#002655]/45"
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EXPO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="paper-surface w-full max-w-[460px] rounded-2xl border border-[#002655]/15 shadow-[0_24px_60px_rgba(0,38,85,0.22)] p-6 md:p-8 text-[#002655]"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-mark.png" alt="" width={40} height={40} className="mb-3" />
                <p className="text-[14px] font-semibold text-[#037A4E] leading-none">
                  Welcome to Mo3allim
                </p>
                <h2 className="font-display text-[30px] leading-tight mt-1">
                  {mode === "login" ? "Sign in" : "Create account"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close modal"
                className="px-3 py-1 rounded-full bg-[#DCEEE6] text-[13px] hover:bg-[#002655] hover:text-[#F1F7F4] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#DCEEE6] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`py-2 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-[#002655] text-[#F1F7F4]"
                    : "text-[#4B5D78]"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`py-2 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-[#002655] text-[#F1F7F4]"
                    : "text-[#4B5D78]"
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#E5533D]/15 border border-[#E5533D]/40 text-[13px] text-[#002655]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-[13px] text-[#4B5D78] mb-1.5">
                      I am joining as
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole("client")}
                        className={`py-2.5 px-3 rounded-xl border text-[14px] font-medium cursor-pointer transition-colors ${
                          role === "client"
                            ? "border-[#037A4E] bg-[#037A4E] text-[#F1F7F4]"
                            : "border-[#002655]/15 bg-[#F1F7F4] text-[#002655]"
                        }`}
                      >
                        IT Student / Dev
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("teacher")}
                        className={`py-2.5 px-3 rounded-xl border text-[14px] font-medium cursor-pointer transition-colors ${
                          role === "teacher"
                            ? "border-[#037A4E] bg-[#037A4E] text-[#F1F7F4]"
                            : "border-[#002655]/15 bg-[#F1F7F4] text-[#002655]"
                        }`}
                      >
                        Teacher / Mentor
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] text-[#4B5D78] mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Dev"
                      className="w-full rounded-xl border border-[#002655]/20 bg-[#F1F7F4] px-3.5 py-2.5 text-[15px] text-[#002655]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-[13px] text-[#4B5D78] mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.dev"
                  className="w-full rounded-xl border border-[#002655]/20 bg-[#F1F7F4] px-3.5 py-2.5 text-[15px] text-[#002655]"
                />
              </div>

              <div>
                <label className="block text-[13px] text-[#4B5D78] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#002655]/20 bg-[#F1F7F4] px-3.5 py-2.5 text-[15px] text-[#002655]"
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-[13px] text-[#4B5D78] mb-1">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#002655]/20 bg-[#F1F7F4] px-3.5 py-2.5 text-[15px] text-[#002655]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#037A4E] hover:bg-[#002655] text-[#F1F7F4] py-3 text-[15px] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? "Working..."
                  : mode === "login"
                  ? "Sign in to studio"
                  : "Create studio account"}
              </button>
            </form>

            {/* Quick demo helpers */}
            <div className="mt-5 pt-4 border-t border-[#002655]/12 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4B5D78]">
              <span>Quick demo accounts:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("client")}
                  className="px-2.5 py-1 rounded-full bg-[#DCEEE6] hover:bg-[#F2B711] text-[#002655] cursor-pointer transition-colors"
                >
                  IT Student
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("teacher")}
                  className="px-2.5 py-1 rounded-full bg-[#DCEEE6] hover:bg-[#F2B711] text-[#002655] cursor-pointer transition-colors"
                >
                  Teacher
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
