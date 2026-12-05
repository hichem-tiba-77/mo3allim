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
      setEmail("student@lumenandslate.edu");
      setPassword("password123");
    } else {
      setEmail("elena@lumenandslate.edu");
      setPassword("password123");
    }
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or create an account"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#13213D]/45"
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EXPO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="paper-surface w-full max-w-[460px] rounded-2xl border border-[#13213D]/15 shadow-[0_24px_60px_rgba(19,33,61,0.22)] p-6 md:p-8 text-[#13213D]"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="font-handwriting text-[22px] text-[#1E4AA0] leading-none">
                  Welcome to the studio
                </p>
                <h2 className="font-display text-[30px] leading-tight mt-1">
                  {mode === "login" ? "Sign in" : "Create account"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close modal"
                className="px-3 py-1 rounded-full bg-[#E9DFCC] text-[13px] hover:bg-[#13213D] hover:text-[#F7F2E7] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#E9DFCC] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`py-2 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-[#13213D] text-[#F7F2E7]"
                    : "text-[#4A5672]"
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
                    ? "bg-[#13213D] text-[#F7F2E7]"
                    : "text-[#4A5672]"
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#E2683C]/15 border border-[#E2683C]/40 text-[13px] text-[#13213D]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-[13px] text-[#4A5672] mb-1.5">
                      I am joining as
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole("client")}
                        className={`py-2.5 px-3 rounded-xl border text-[14px] font-medium cursor-pointer transition-colors ${
                          role === "client"
                            ? "border-[#1E4AA0] bg-[#1E4AA0] text-[#F7F2E7]"
                            : "border-[#13213D]/15 bg-[#F7F2E7] text-[#13213D]"
                        }`}
                      >
                        IT Student / Dev
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("teacher")}
                        className={`py-2.5 px-3 rounded-xl border text-[14px] font-medium cursor-pointer transition-colors ${
                          role === "teacher"
                            ? "border-[#1E4AA0] bg-[#1E4AA0] text-[#F7F2E7]"
                            : "border-[#13213D]/15 bg-[#F7F2E7] text-[#13213D]"
                        }`}
                      >
                        Teacher / Mentor
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] text-[#4A5672] mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Dev"
                      className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[15px] text-[#13213D]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-[13px] text-[#4A5672] mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.dev"
                  className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[15px] text-[#13213D]"
                />
              </div>

              <div>
                <label className="block text-[13px] text-[#4A5672] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[15px] text-[#13213D]"
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-[13px] text-[#4A5672] mb-1">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[15px] text-[#13213D]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] py-3 text-[15px] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? "Working..."
                  : mode === "login"
                  ? "Sign in to studio"
                  : "Create studio account"}
              </button>
            </form>

            {/* Quick demo helpers */}
            <div className="mt-5 pt-4 border-t border-[#13213D]/12 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4A5672]">
              <span>Quick demo accounts:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("client")}
                  className="px-2.5 py-1 rounded-full bg-[#E9DFCC] hover:bg-[#F4B63F] text-[#13213D] cursor-pointer transition-colors"
                >
                  IT Student
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("teacher")}
                  className="px-2.5 py-1 rounded-full bg-[#E9DFCC] hover:bg-[#F4B63F] text-[#13213D] cursor-pointer transition-colors"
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
