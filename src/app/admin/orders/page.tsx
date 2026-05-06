"use client";

import { useEffect, useState } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";

type OrderRow = {
  id: string;
  created_at: string;
  total_amount: number | null;
  status: string | null;
  user_id: string | null;
  products: { name: string; tribe: string; image_url: string | null } | null;
  customer_email?: string | null;
};

function statusClass(status: string | null) {
  if (status === "confirmed") return "bg-green-500/20 text-green-300";
  if (status === "shipped") return "bg-purple/20 text-purple";
  return "bg-yellow-500/20 text-yellow-300";
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    const response = await fetch("/api/admin/orders", { cache: "no-store" });
    const result = (await response.json()) as { success?: boolean; orders?: OrderRow[]; error?: string };
    if (!response.ok || !result.success) {
      setError(result.error || "Failed to load orders.");
      return;
    }
    setOrders(result.orders || []);
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const updateStatus = async (id: string, status: "confirmed" | "shipped") => {
    const response = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const result = (await response.json()) as { success?: boolean; error?: string };
    if (!response.ok || !result.success) {
      setError(result.error || "Failed to update status.");
      return;
    }

    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, status } : order)));
  };

  return (
    <AdminLayoutShell title="Orders">
      {error ? <p className="mb-4 font-inter text-sm text-red-400">{error}</p> : null}
      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-card">
        <table className="min-w-[1100px] w-full border-collapse">
          <thead>
            <tr className="border-b border-[#2A2A2A] text-left">
              {["Order ID", "Customer Email", "Tribe", "Product", "Amount", "Status", "Date", "Actions"].map(
                (head) => (
                  <th key={head} className="px-4 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">
                    {head}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-[#202020]">
                <td className="px-4 py-3 font-inter text-xs text-gray-200">{order.id.slice(0, 8)}...</td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">
                  {order.customer_email || "-"}
                </td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">{order.products?.tribe || "-"}</td>
                <td className="px-4 py-3 font-inter text-sm text-white">{order.products?.name || "-"}</td>
                <td className="px-4 py-3 font-inter text-sm text-purple">Rs {order.total_amount || 0}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-3 py-1 font-inter text-xs ${statusClass(order.status)}`}>
                    {order.status || "payment_pending"}
                  </span>
                </td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">
                  {new Date(order.created_at).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void updateStatus(order.id, "confirmed")}
                      className="rounded-lg border border-green-500/40 px-3 py-1 text-xs text-green-300"
                    >
                      CONFIRM PAYMENT
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateStatus(order.id, "shipped")}
                      className="rounded-lg border border-purple/50 px-3 py-1 text-xs text-purple"
                    >
                      MARK SHIPPED
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center font-inter text-sm text-gray-500">
                  No orders found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </AdminLayoutShell>
  );
}
