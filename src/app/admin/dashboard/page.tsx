"use client";

import { useEffect, useState } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";

type Stats = {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  activeProducts: number;
};

const initialStats: Stats = {
  totalUsers: 0,
  totalOrders: 0,
  totalRevenue: 0,
  activeProducts: 0,
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>(initialStats);
  const [error, setError] = useState("");

  useEffect(() => {
    const setupAndFetch = async () => {
      setError("");
      await fetch("/api/admin/setup", { method: "POST" });
      const response = await fetch("/api/admin/stats", { cache: "no-store" });
      const result = (await response.json()) as { success?: boolean; stats?: Stats; error?: string };
      if (!response.ok || !result.success || !result.stats) {
        setError(result.error || "Failed to load stats");
        return;
      }
      setStats(result.stats);
    };

    void setupAndFetch();
    const interval = setInterval(() => void setupAndFetch(), 30000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    { label: "Total Users", value: stats.totalUsers },
    { label: "Total Orders", value: stats.totalOrders },
    { label: "Total Revenue", value: `Rs ${stats.totalRevenue}` },
    { label: "Active Products", value: stats.activeProducts },
  ];

  return (
    <AdminLayoutShell title="Dashboard">
      {error ? <p className="mb-4 font-inter text-sm text-red-400">{error}</p> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-[#262626] bg-card p-5">
            <p className="font-inter text-sm text-gray-400">{card.label}</p>
            <p className="mt-2 font-bebas text-5xl text-purple">{card.value}</p>
          </div>
        ))}
      </div>
    </AdminLayoutShell>
  );
}
