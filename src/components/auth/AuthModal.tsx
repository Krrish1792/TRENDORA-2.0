"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthMode = "signup" | "login";

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setError("");
      setPassword("");
      setConfirmPassword("");
    }
  }, [isOpen]);

  const buttonLabel = useMemo(
    () => (mode === "signup" ? "CREATE ACCOUNT" : "LOG IN"),
    [mode],
  );

  const persistStyleResult = async (userId: string) => {
    if (!userId) return;

    const savedResultRaw = localStorage.getItem("quiz-result");
    if (!savedResultRaw) return;

    const savedResult = JSON.parse(savedResultRaw) as {
      tribe?: string;
      styleDNA?: string;
      stylePersonality?: string;
      description?: string;
      styleAdvice?: string;
      outfitSuggestion?: string;
    };

    if (!savedResult.tribe && !savedResult.styleDNA) return;

    const { error: insertError } = await supabase.from("style_results").insert({
      user_id: userId,
      tribe: savedResult.tribe || null,
      style_dna: savedResult.styleDNA || null,
      style_personality: savedResult.stylePersonality || null,
      description: savedResult.description || null,
      style_advice: savedResult.styleAdvice || null,
      outfit_suggestion: savedResult.outfitSuggestion || null,
    });

    if (insertError) {
      throw new Error(insertError.message);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    if (!password) {
      setError("Password is required.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      let authenticatedUser: User | null = null;

      if (mode === "signup") {
        const { data: signupData, error: signupError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signupError) throw signupError;
        authenticatedUser = signupData.user;
      } else {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (loginError) throw loginError;
        authenticatedUser = loginData.user;
      }

      if (authenticatedUser?.id) {
        await persistStyleResult(authenticatedUser.id);
      } else if (mode === "signup") {
        // Some projects require email verification before session exists.
        onClose();
        onSuccess?.();
        return;
      } else {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user?.id) {
          throw new Error("Auth session missing! Please log in again.");
        }

        await persistStyleResult(user.id);
      }

      onClose();
      onSuccess?.();
    } catch (authError) {
      const message =
        authError instanceof Error ? authError.message : "Authentication failed.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[120] bg-black/75 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-md bg-[#111111] border border-[#2A2A2A] rounded-2xl p-6 md:p-8 relative"
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 text-gray-500 hover:text-white transition-colors"
              aria-label="Close auth modal"
            >
              <X size={20} />
            </button>

            <div className="mb-6">
              <h2 className="text-4xl font-bebas text-white mb-1">JOIN TRENDORA</h2>
              <p className="text-sm text-gray-500 font-inter">
                Unlock your tribe drop and continue checkout.
              </p>
            </div>

            <div className="bg-[#1A1A1A] rounded-xl p-1 grid grid-cols-2 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === "signup" ? "bg-purple text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                SIGN UP
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === "login" ? "bg-purple text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                LOG IN
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white outline-none focus:border-purple"
                autoComplete="email"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white outline-none focus:border-purple"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              {mode === "signup" && (
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white outline-none focus:border-purple"
                  autoComplete="new-password"
                />
              )}

              {error ? <p className="text-red-500 text-sm font-inter">{error}</p> : null}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-purple hover:bg-[#8B4DD5] disabled:opacity-60 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition"
              >
                {isLoading ? "PLEASE WAIT..." : buttonLabel}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
