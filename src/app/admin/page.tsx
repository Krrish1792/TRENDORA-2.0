"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as { success?: boolean; error?: string };

      if (!response.ok || !result.success) {
        setError(result.error || "Wrong password");
        return;
      }

      router.push("/admin/dashboard");
    } catch {
      setError("Unable to login right now.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-2xl border border-[#262626] bg-card p-8">
        <h1 className="mb-6 text-center font-bebas text-6xl tracking-[0.08em] text-white">TRENDORA ADMIN</h1>
        <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-400">Password</label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-white outline-none focus:border-purple"
          required
        />
        {error ? <p className="mt-3 font-inter text-sm text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-5 w-full rounded-xl bg-purple py-3 font-bebas text-xl tracking-[0.1em] text-white transition hover:bg-[#8B4DD5] disabled:opacity-50"
        >
          {isLoading ? "LOGGING IN..." : "LOGIN"}
        </button>
      </form>
    </main>
  );
}
