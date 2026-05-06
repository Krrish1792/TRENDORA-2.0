"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type ResultData = {
  styleDNA: string;
  tribe: string;
  stylePersonality: string;
  description: string;
  styleAdvice: string;
  outfitSuggestion: string;
};

type TribeInfo = {
  name: string;
  desc: string;
  accent: string;
  memberCount: string;
};

const TRIBE_INFO: Record<string, TribeInfo> = {
  "VOID COLLECTIVE": {
    name: "VOID COLLECTIVE",
    desc: "Dark / Minimal / Raw",
    accent: "#9B5DE5",
    memberCount: "247 members",
  },
  "SOLAR REBELS": {
    name: "SOLAR REBELS",
    desc: "Vibrant / Street / Bold",
    accent: "#F72585",
    memberCount: "189 members",
  },
  "EARTH NOMADS": {
    name: "EARTH NOMADS",
    desc: "Earthy / Cultural / Real",
    accent: "#4CAF50",
    memberCount: "156 members",
  },
};

// Skin tone hex values
const SKIN_TONE_HEX: Record<string, string> = {
  "Deep Brown": "#2C1810",
  "Brown": "#6B3A2A",
  "Indian / Wheatish": "#C68642",
  "Fair": "#E8B88A",
  "Very Fair": "#F5D5B8",
};

export default function ResultPage() {
  const [result, setResult] = useState<ResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dnaRevealed, setDnaRevealed] = useState(false);
  const [tribeRevealed, setTribeRevealed] = useState(false);
  const [personalityRevealed, setPersonalityRevealed] = useState(false);
  const [descriptionRevealed, setDescriptionRevealed] = useState(false);
  const [adviceRevealed, setAdviceRevealed] = useState(false);
  const [outfitRevealed, setOutfitRevealed] = useState(false);
  const [skinToneColor, setSkinToneColor] = useState<string>("#C68642");

  useEffect(() => {
    let cancelled = false;

    const fetchResult = async () => {
      try {
        const savedAnswers = localStorage.getItem("quiz-answers");
        if (!savedAnswers) {
          window.location.href = "/quiz";
          return;
        }

        const answers = JSON.parse(savedAnswers);

        // Store skin tone color
        const skinToneAnswer = answers[13] as string;
        if (skinToneAnswer && SKIN_TONE_HEX[skinToneAnswer]) {
          setSkinToneColor(SKIN_TONE_HEX[skinToneAnswer]);
        }

        const res = await fetch("/api/analyze-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });

        if (!res.ok) throw new Error("Failed to fetch result");

        const data = await res.json();
        if (cancelled) return;
        setResult(data);

        // Save full result to localStorage
        localStorage.setItem("quiz-result", JSON.stringify(data));
      } catch (error) {
        console.error("Error fetching result:", error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchResult();

    return () => {
      cancelled = true;
    };
  }, []);

  // Trigger animations in sequence
  useEffect(() => {
    if (result) {
      const timers = [
        setTimeout(() => setDnaRevealed(true), 100),
        setTimeout(() => setTribeRevealed(true), 1600),
        setTimeout(() => setPersonalityRevealed(true), 2200),
        setTimeout(() => setDescriptionRevealed(true), 2800),
        setTimeout(() => setAdviceRevealed(true), 3400),
        setTimeout(() => setOutfitRevealed(true), 4000),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [result]);

  // Typewriter effect for DNA
  const TypewriterText = ({ text, revealed }: { text: string; revealed: boolean }) => {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
      if (!revealed) {
        setDisplayedText("");
        return;
      }

      let index = 0;
      const timer = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.slice(0, index + 1));
          index++;
        } else {
          clearInterval(timer);
        }
      }, 50);

      return () => clearInterval(timer);
    }, [text, revealed]);

    return <span>{displayedText}</span>;
  };

  // Parse style personality into 3 words
  const personalityWords = result?.stylePersonality
    .split(".")
    .filter((w) => w.trim())
    .map((w) => w.trim()) || [];

  const tribeInfo = result?.tribe ? TRIBE_INFO[result.tribe] : null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 rounded-full bg-purple/20 mx-auto mb-6 flex items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full bg-purple/40 animate-pulse" />
          </motion.div>
          <h2 className="text-4xl font-bebas text-white mb-2">
            Reading your identity...
          </h2>
          <motion.p
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-purple font-inter text-lg"
          >
            ...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bebas text-white mb-4">
            Something went wrong
          </h2>
          <button
            onClick={() => (window.location.href = "/quiz")}
            className="px-8 py-4 bg-purple text-white rounded-full font-inter"
          >
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#141414]">
      {/* SECTION 1 — Style DNA */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-gray-500 font-inter text-sm mb-4 tracking-[0.2em]"
          >
            YOUR STYLE DNA
          </motion.p>
          <motion.h1
            className="text-5xl md:text-7xl lg:text-8xl font-bebas text-white min-h-[120px] flex items-center justify-center"
            style={{
              textShadow: dnaRevealed ? "0 0 30px rgba(155, 93, 229, 0.5)" : "none",
            }}
          >
            <TypewriterText text={result.styleDNA} revealed={dnaRevealed} />
          </motion.h1>
        </div>
      </section>

      {/* SECTION 2 — Tribe */}
      <AnimatePresence>
        {tribeRevealed && tribeInfo && (
          <motion.section
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="py-12 px-6"
          >
            <div className="max-w-2xl mx-auto">
              <div
                className="bg-[#1C1C1C] border-2 rounded-2xl p-10 text-center relative overflow-hidden"
                style={{ borderColor: tribeInfo.accent }}
              >
                <motion.div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: tribeInfo.accent }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                />
                <p
                  className="font-inter text-xs mb-3 tracking-widest"
                  style={{ color: tribeInfo.accent }}
                >
                  YOUR TRIBE
                </p>
                <h2
                  className="text-4xl md:text-6xl font-bebas text-white mb-3"
                  style={{ color: tribeInfo.accent }}
                >
                  {tribeInfo.name}
                </h2>
                <p className="text-gray-500 font-inter text-sm mb-4">
                  {tribeInfo.desc}
                </p>
                <p className="text-gray-600 font-inter text-xs">
                  {tribeInfo.memberCount}
                </p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* SECTION 3 — Style Personality */}
      <AnimatePresence>
        {personalityRevealed && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="py-20 px-6 bg-[#1C1C1C]"
          >
            <div className="max-w-4xl mx-auto">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-purple font-inter text-sm mb-8 text-center tracking-widest"
              >
                YOUR STYLE PERSONALITY
              </motion.p>
              <div className="flex justify-center gap-3 md:gap-6 lg:gap-8 flex-wrap">
                {personalityWords.map((word, idx) => (
                  <motion.div
                    key={word}
                    initial={{ opacity: 0, scale: 0.5, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.3 + idx * 0.15, type: "spring", stiffness: 100 }}
                    className="text-3xl md:text-5xl lg:text-6xl font-bebas text-white tracking-wider"
                  >
                    {word}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* SECTION 4 — Personal Description */}
      <AnimatePresence>
        {descriptionRevealed && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="py-20 px-6"
          >
            <div className="max-w-3xl mx-auto text-center">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl md:text-2xl text-gray-400 font-inter italic leading-relaxed"
              >
                {result.description}
              </motion.p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* SECTION 5 — Style Advice */}
      <AnimatePresence>
        {adviceRevealed && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="py-12 px-6"
          >
            <div className="max-w-2xl mx-auto">
              <div className="bg-[#1C1C1C] border-l-4 border-purple rounded-r-2xl p-8 md:p-10">
                <p className="text-purple font-inter text-xs mb-5 tracking-widest">
                  YOUR STYLE ADVICE
                </p>
                <p className="text-white font-inter text-lg leading-relaxed">
                  {result.styleAdvice}
                </p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* SECTION 6 — Skin Tone Outfit Suggestion */}
      <AnimatePresence>
        {outfitRevealed && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="py-12 px-6 pb-40"
          >
            <div className="max-w-2xl mx-auto">
              <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-2xl p-8 md:p-12 text-center">
                <p className="text-purple font-inter text-xs mb-6 tracking-widest">
                  STYLED FOR YOUR SKIN TONE
                </p>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  className="w-12 h-12 rounded-full mx-auto mb-6 border-2 border-white/50"
                  style={{ backgroundColor: skinToneColor }}
                />
                <p className="text-gray-300 font-inter text-lg leading-relaxed italic mb-6">
                  {result.outfitSuggestion}
                </p>
                <p className="text-gray-600 font-inter text-xs">
                  All suggestions are from your tribe&apos;s exclusive collection
                </p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* CTA BUTTON */}
      <AnimatePresence>
        {outfitRevealed && tribeInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="fixed bottom-0 left-0 right-0 px-6 py-6 bg-gradient-to-t from-[#141414] to-transparent"
          >
            <div className="max-w-4xl mx-auto">
              <motion.a
                href={`/tribe/${result.tribe.toLowerCase().replace(/\s+/g, "-")}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="block w-full py-5 bg-purple text-white text-center rounded-full font-bebas text-xl tracking-wider"
                style={{
                  backgroundColor: tribeInfo.accent,
                  boxShadow: `0 0 30px ${tribeInfo.accent}40`,
                }}
              >
                SHOP {result.tribe} DROP →
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
