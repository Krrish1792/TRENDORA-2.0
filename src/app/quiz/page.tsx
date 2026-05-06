"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Loader2 } from "lucide-react";

// Types
type SkinToneOption = {
  swatch: string;
  name: string;
  subtitle: string;
};

type Question =
  | { id: number; question: string; type: "single" | "multiple"; options: string[] }
  | { id: number; question: string; type: "text"; placeholder: string }
  | { id: number; question: string; type: "tribe"; tribes: { name: string; desc: string; accent: string }[] }
  | { id: number; question: string; type: "skintone"; options: SkinToneOption[] };

// Quiz questions data
const questions: Question[] = [
  {
    id: 1,
    question: "What is your music taste?",
    type: "single",
    options: [
      "Hip-hop / Trap",
      "Indie / Lo-fi",
      "EDM / Rave",
      "Folk / Regional",
      "Anime OST / Dark Ambient",
    ],
  },
  {
    id: 2,
    question: "Pick your aesthetic",
    type: "single",
    options: [
      "Dark & Minimal",
      "Vibrant & Bold",
      "Streetwear & Urban",
      "Earthy & Cultural",
      "Futuristic",
    ],
  },
  {
    id: 3,
    question: "Your perfect Saturday?",
    type: "single",
    options: [
      "Rooftop with friends, city lights",
      "Solo walk, headphones, exploring",
      "Gaming + creating all day",
      "Local market + street food",
      "House party, centre of attention",
    ],
  },
  {
    id: 4,
    question: "Your colour palette?",
    type: "single",
    options: [
      "Black / Grey / White",
      "Beige / Brown / Olive",
      "Red / Orange / Yellow",
      "Purple / Blue / Dark Green",
      "Neon / Chrome / Metallic",
    ],
  },
  {
    id: 5,
    question: "What matters most in clothing?",
    type: "single",
    options: [
      "Nobody else has the same piece",
      "Reflects MY personality exactly",
      "Quality fabric and perfect fit",
      "Connected to my culture",
      "Looks like it's from the future",
    ],
  },
  {
    id: 6,
    question: "How do you carry yourself?",
    type: "single",
    options: [
      "I walk in and own the room",
      "I observe before I engage",
      "I blend in but stand out subtly",
      "I'm always the most comfortable",
      "I make people curious about me",
    ],
  },
  {
    id: 7,
    question: "Your wardrobe right now is?",
    type: "single",
    options: [
      "All black everything",
      "Neutral tones and basics",
      "Whatever was on sale honestly",
      "A mix of everything random",
      "Carefully picked statement pieces",
    ],
  },
  {
    id: 8,
    question: "How do you feel about logos on clothes?",
    type: "single",
    options: [
      "Hate it — let design speak",
      "Love it — flex is real",
      "Only if subtle and minimal",
      "Don't care either way",
      "Only underground brands matter",
    ],
  },
  {
    id: 9,
    question: "Pick your going out uniform",
    type: "single",
    options: [
      "Oversized dark tee + baggy pants",
      "Clean fitted outfit head to toe",
      "Layered look with accessories",
      "Whatever feels right that day",
      "Statement piece + simple base",
    ],
  },
  {
    id: 10,
    question: "Your vibe in one word?",
    type: "single",
    options: ["Rebellious", "Mysterious", "Energetic", "Grounded", "Futuristic"],
  },
  {
    id: 12,
    question: "Which tribe feels like home?",
    type: "tribe",
    tribes: [
      {
        name: "VOID COLLECTIVE",
        desc: "Dark / Minimal / Raw",
        accent: "#9B5DE5",
      },
      {
        name: "SOLAR REBELS",
        desc: "Vibrant / Street / Bold",
        accent: "#F72585",
      },
      {
        name: "EARTH NOMADS",
        desc: "Earthy / Cultural / Real",
        accent: "#4CAF50",
      },
    ],
  },
  {
    id: 13,
    question: "What is your skin tone?",
    type: "skintone",
    options: [
      { swatch: "#2C1810", name: "Deep Brown", subtitle: "Rich & Deep" },
      { swatch: "#6B3A2A", name: "Brown", subtitle: "Warm & Earthy" },
      { swatch: "#C68642", name: "Indian / Wheatish", subtitle: "Golden & Warm" },
      { swatch: "#E8B88A", name: "Fair", subtitle: "Light & Warm" },
      { swatch: "#F5D5B8", name: "Very Fair", subtitle: "Soft & Light" },
    ],
  },
];

// Slide animation variants
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -100 : 100,
    opacity: 0,
  }),
};

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [direction, setDirection] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Load answers from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("quiz-answers");
    if (saved) {
      setAnswers(JSON.parse(saved));
    }
  }, []);

  // Save answers to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("quiz-answers", JSON.stringify(answers));
  }, [answers]);

  const handleSingleSelect = (option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questions[currentQuestion].id]: option,
    }));
  };

  const handleMultipleToggle = (option: string) => {
    const current = (answers[questions[currentQuestion].id] as string[]) || [];
    const updated = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    setAnswers((prev) => ({
      ...prev,
      [questions[currentQuestion].id]: updated,
    }));
  };

  const handleTextChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questions[currentQuestion].id]: value,
    }));
  };

  const handleTribeSelect = (tribeName: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questions[currentQuestion].id]: tribeName,
    }));
  };

  const handleSkinToneSelect = (optionName: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questions[currentQuestion].id]: optionName,
    }));
  };

  const isNextEnabled = () => {
    const answer = answers[questions[currentQuestion].id];
    if (!answer) return false;
    if (questions[currentQuestion].type === "multiple") {
      return (answer as string[]).length > 0;
    }
    if (questions[currentQuestion].type === "text") {
      return (answer as string).trim().length > 0;
    }
    if (questions[currentQuestion].type === "skintone") {
      return typeof answer === "string" && answer.length > 0;
    }
    return true;
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1 && isNextEnabled()) {
      setDirection(1);
      setCurrentQuestion((prev) => prev + 1);
    } else if (currentQuestion === questions.length - 1) {
      // Show loading screen
      setIsLoading(true);
      setTimeout(() => {
        window.location.href = "/result";
      }, 2500);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setDirection(-1);
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple/30 border-t-purple rounded-full mx-auto mb-6"
          />
          <h2 className="text-3xl font-bebas text-white mb-2">
            Analysing your Style DNA
          </h2>
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-purple font-inter text-lg"
          >
            ...
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] relative overflow-hidden">
      {/* Progress bar at top */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <div className="h-1 bg-[#1A1A1A]">
          <motion.div
            className="h-full bg-purple"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between items-center px-8 py-3 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-[#1E1E1E]">
          <span className="text-gray-500 font-inter text-sm">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span className="text-purple font-bebas text-lg tracking-wider">
            {String(currentQuestion + 1).padStart(2, "0")} / {questions.length}
          </span>
        </div>
      </div>

      {/* Main content */}
      <div className="pt-28 pb-32 px-6 min-h-screen flex items-center">
        <div className="max-w-4xl mx-auto w-full">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentQuestion}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              {/* Question title */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="text-4xl md:text-5xl font-bebas text-white mb-12 text-center"
              >
                {currentQ.question}
              </motion.h1>

              {/* Single select options */}
              {currentQ.type === "single" && (
                <div className="grid md:grid-cols-2 gap-4">
                  {(currentQ.options as string[]).map((option, idx) => {
                    const isSelected =
                      answers[currentQ.id] === option;
                    return (
                      <motion.button
                        key={option}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        whileHover={{ scale: 1.02, borderColor: "#9B5DE5" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSingleSelect(option)}
                        className={`p-6 rounded-xl border-2 text-left transition-all duration-300 ${
                          isSelected
                            ? "border-[#9B5DE5] bg-[#9B5DE5]/10"
                            : "border-[#1E1E1E] bg-[#161616] hover:bg-[#1A1A1A]"
                        }`}
                      >
                        <span
                          className={`font-inter text-lg ${
                            isSelected ? "text-white" : "text-gray-400"
                          }`}
                        >
                          {option}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* Text input */}
              {currentQ.type === "text" && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="max-w-md mx-auto"
                >
                  <input
                    type="text"
                    value={(answers[currentQ.id] as string) || ""}
                    onChange={(e) => handleTextChange(e.target.value)}
                    placeholder={currentQ.placeholder}
                    className="w-full bg-[#161616] border-2 border-[#1E1E1E] rounded-xl px-6 py-5 text-white font-inter text-lg focus:outline-none focus:border-[#9B5DE5] transition-colors placeholder:text-gray-600"
                    autoFocus
                  />
                </motion.div>
              )}

              {/* Multiple select */}
              {currentQ.type === "multiple" && (
                <div className="grid md:grid-cols-2 gap-4">
                  {(currentQ.options as string[]).map((option, idx) => {
                    const current =
                      (answers[currentQ.id] as string[]) || [];
                    const isSelected = current.includes(option);
                    return (
                      <motion.button
                        key={option}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        whileHover={{ scale: 1.02, borderColor: "#9B5DE5" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleMultipleToggle(option)}
                        className={`p-6 rounded-xl border-2 text-left transition-all duration-300 ${
                          isSelected
                            ? "border-[#9B5DE5] bg-[#9B5DE5]/10"
                            : "border-[#1E1E1E] bg-[#161616] hover:bg-[#1A1A1A]"
                        }`}
                      >
                        <span
                          className={`font-inter text-lg ${
                            isSelected ? "text-white" : "text-gray-400"
                          }`}
                        >
                          {option}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* Tribe selection */}
              {currentQ.type === "tribe" && currentQ.tribes && (
                <div className="grid md:grid-cols-3 gap-6">
                  {currentQ.tribes.map((tribe, idx) => {
                    const isSelected =
                      answers[currentQ.id] === tribe.name;
                    return (
                      <motion.button
                        key={tribe.name}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.15 }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleTribeSelect(tribe.name)}
                        className={`p-8 rounded-2xl border-2 text-center transition-all duration-300 ${
                          isSelected
                            ? "border-opacity-100 bg-opacity-20"
                            : "border-[#1E1E1E] bg-[#161616] hover:border-opacity-60"
                        }`}
                        style={{
                          borderColor: isSelected
                            ? tribe.accent
                            : undefined,
                          backgroundColor: isSelected
                            ? `${tribe.accent}20`
                            : undefined,
                        }}
                      >
                        <h3
                          className="text-2xl font-bebas mb-2"
                          style={{ color: tribe.accent }}
                        >
                          {tribe.name}
                        </h3>
                        <p className="text-gray-500 font-inter text-sm">
                          {tribe.desc}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* Skin tone selection */}
              {currentQ.type === "skintone" && currentQ.options && (
                <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {currentQ.options.map((option, idx) => {
                    const isSelected =
                      answers[currentQ.id] === option.name;
                    return (
                      <motion.button
                        key={option.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSkinToneSelect(option.name)}
                        className={`p-6 rounded-xl border-2 flex flex-col items-center gap-4 transition-all duration-300 ${
                          isSelected
                            ? "bg-[#1A1A1A]"
                            : "border-[#1E1E1E] bg-[#161616] hover:bg-[#1A1A1A]"
                        }`}
                        style={{
                          borderColor: isSelected ? option.swatch : undefined,
                        }}
                      >
                        <div
                          className="w-[60px] h-[60px] rounded-full border-2"
                          style={{
                            backgroundColor: option.swatch,
                            borderColor: isSelected ? option.swatch : "#1E1E1E",
                          }}
                        />
                        <div className="text-center">
                          <p className={`font-inter font-semibold mb-1 ${
                            isSelected ? "text-white" : "text-gray-400"
                          }`}>
                            {option.name}
                          </p>
                          <p className="text-gray-600 text-sm font-inter">
                            {option.subtitle}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="fixed bottom-0 left-0 right-0 px-6 py-6 bg-gradient-to-t from-[#0A0A0A] to-transparent">
        <div className="max-w-4xl mx-auto flex justify-between">
          <motion.button
            onClick={handleBack}
            disabled={currentQuestion === 0}
            className={`flex items-center gap-2 px-8 py-4 rounded-full font-inter font-semibold transition-all ${
              currentQuestion === 0
                ? "opacity-0 pointer-events-none"
                : "border-2 border-white/30 text-white hover:border-[#9B5DE5] hover:text-[#9B5DE5]"
            }`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: currentQuestion > 0 ? 1 : 0, x: 0 }}
          >
            <ArrowLeft className="w-4 h-4" />
            BACK
          </motion.button>

          <motion.button
            onClick={handleNext}
            disabled={!isNextEnabled()}
            className={`flex items-center gap-2 px-8 py-4 rounded-full font-inter font-semibold transition-all ${
              isNextEnabled()
                ? "bg-[#9B5DE5] text-white hover:bg-[#8B4DD5] shadow-lg shadow-purple/30"
                : "bg-[#1E1E1E] text-gray-600 cursor-not-allowed"
            }`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {currentQuestion === questions.length - 1 ? (
              <>
                COMPLETE
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                NEXT
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
