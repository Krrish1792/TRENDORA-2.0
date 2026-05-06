"use client";

import { useEffect, useState } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";

type UserRow = {
  id: string;
  style_dna: string | null;
  tribe: string | null;
  style_personality: string | null;
  created_at: string;
  email?: string | null;
};

export default function UsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const result = (await response.json()) as { success?: boolean; users?: UserRow[]; error?: string };
      if (!response.ok || !result.success) {
        setError(result.error || "Failed to load users.");
        return;
      }
      setRows(result.users || []);
    };
    void load();
  }, []);

  return (
    <AdminLayoutShell title="Users">
      {error ? <p className="mb-4 font-inter text-sm text-red-400">{error}</p> : null}
      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-card">
        <table className="min-w-[900px] w-full border-collapse">
          <thead>
            <tr className="border-b border-[#2A2A2A] text-left">
              {["Email", "Style DNA", "Tribe", "Style Personality", "Joined Date"].map((head) => (
                <th key={head} className="px-4 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-[#202020]">
                <td className="px-4 py-3 font-inter text-sm text-gray-200">{row.email || "-"}</td>
                <td className="px-4 py-3 font-inter text-sm text-white">{row.style_dna || "-"}</td>
                <td className="px-4 py-3 font-inter text-sm text-purple">{row.tribe || "-"}</td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">{row.style_personality || "-"}</td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">
                  {new Date(row.created_at).toLocaleDateString("en-IN")}
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center font-inter text-sm text-gray-500">
                  No users found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </AdminLayoutShell>
  );
}
