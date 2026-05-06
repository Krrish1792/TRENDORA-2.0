"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { getTribeBySlug } from "@/lib/tribes";

export default function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const tribeSlug = searchParams.get("tribe") || "";
  const tribe = getTribeBySlug(tribeSlug);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-6 py-16 text-white">
      <div className="w-full max-w-2xl text-center">
        <motion.div
          className="mx-auto mb-8 flex h-24 w-24 items-center justify-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <svg viewBox="0 0 100 100" className="h-24 w-24">
            <circle cx="50" cy="50" r="45" stroke="#9B5DE5" strokeOpacity="0.25" strokeWidth="3" fill="none" />
            <motion.path
              d="M30 52 L45 66 L72 36"
              stroke="#9B5DE5"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: "easeInOut", delay: 0.1 }}
            />
          </svg>
        </motion.div>

        <h1 className="text-6xl font-bebas">ORDER CONFIRMED</h1>
        <p className="mt-3 font-inter text-xl">
          Welcome to{" "}
          <span style={{ color: tribe?.accent || "#9B5DE5" }} className="font-semibold">
            {tribe?.name || "YOUR TRIBE"}
          </span>{" "}
          🖤
        </p>
        <p className="mt-2 text-xs font-inter text-gray-500">Order ID: {orderId || "N/A"}</p>

        <div className="mt-8 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
          <p className="font-inter text-gray-300">
            Your drop is being prepared. You will be notified personally when the next drop launches for your tribe.
          </p>
        </div>

        <p className="mt-4 text-sm font-inter italic text-gray-500">
          Our team will verify your UPI payment within 24 hours.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-xl border border-white px-8 py-3 font-bebas text-xl text-white transition hover:bg-white hover:text-[#0A0A0A]"
        >
          BACK TO HOME
        </Link>
      </div>
    </main>
  );
}

