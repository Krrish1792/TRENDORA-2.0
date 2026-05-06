"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { TRIBES } from "@/lib/tribes";

type StyleResult = {
  style_dna: string | null;
  tribe: string | null;
  recommended_size: string | null;
  best_cut: string | null;
  description: string | null;
};

type OrderRecord = {
  id: string;
  created_at: string;
  product_id: string | null;
  size_selected: string | null;
  total_amount: number | null;
  status: string | null;
};

type ProductNameMap = Record<string, string>;

function getStatusBadge(status: string | null) {
  if (status === "confirmed") {
    return {
      label: "Confirmed",
      className: "bg-green-500/15 text-green-300 border border-green-400/30",
    };
  }

  if (status === "shipped") {
    return {
      label: "Shipped",
      className: "bg-purple/20 text-purple border border-purple/40",
    };
  }

  return {
    label: "Verifying",
    className: "bg-yellow-500/15 text-yellow-300 border border-yellow-400/30",
  };
}

function formatDate(input: string) {
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AccountPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [styleResult, setStyleResult] = useState<StyleResult | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [productNames, setProductNames] = useState<ProductNameMap>({});

  useEffect(() => {
    const loadData = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace("/");
        return;
      }

      setUserEmail(session.user.email || "");

      const { data: styleRows } = await supabase
        .from("style_results")
        .select("style_dna, tribe, recommended_size, best_cut, description")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      const latestStyle = (styleRows?.[0] as StyleResult | undefined) || null;
      setStyleResult(latestStyle);

      const { data: orderRows } = await supabase
        .from("orders")
        .select("id, created_at, product_id, size_selected, total_amount, status")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });

      const safeOrders = (orderRows as OrderRecord[] | null) || [];
      setOrders(safeOrders);

      const productIds = Array.from(
        new Set(safeOrders.map((order) => order.product_id).filter((id): id is string => Boolean(id))),
      );

      if (productIds.length > 0) {
        const { data: productRows } = await supabase
          .from("products")
          .select("id, name")
          .in("id", productIds);

        const map: ProductNameMap = {};
        (productRows || []).forEach((item) => {
          const row = item as { id?: string; name?: string };
          if (row.id && row.name) {
            map[row.id] = row.name;
          }
        });
        setProductNames(map);
      }

      setIsLoading(false);
    };

    void loadData();
  }, [router]);

  const tribeAccent = useMemo(() => {
    if (!styleResult?.tribe) return "#9B5DE5";
    const bySlug = Object.values(TRIBES).find((item) => item.slug === styleResult.tribe);
    if (bySlug) return bySlug.accent;
    const byName = Object.values(TRIBES).find(
      (item) => item.name.toLowerCase() === styleResult.tribe?.toLowerCase(),
    );
    return byName?.accent || "#9B5DE5";
  }, [styleResult?.tribe]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background px-6 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="font-inter text-gray-500">Loading account...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 border-b border-[#222222] pb-6">
          <h1 className="text-6xl font-bebas">MY IDENTITY</h1>
          <p className="mt-2 font-inter text-sm text-gray-500">{userEmail}</p>
        </header>

        <section className="mb-10 rounded-2xl border border-[#262626] bg-card p-6 md:p-8">
          <h2 className="mb-5 text-4xl font-bebas">STYLE DNA</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#2A2A2A] bg-[#171717] p-4">
              <p className="mb-1 text-xs font-inter uppercase tracking-[0.15em] text-gray-500">DNA</p>
              <p className="font-inter text-lg text-white">{styleResult?.style_dna || "Not available yet"}</p>
            </div>
            <div className="rounded-xl border border-[#2A2A2A] bg-[#171717] p-4">
              <p className="mb-1 text-xs font-inter uppercase tracking-[0.15em] text-gray-500">Tribe</p>
              <p className="font-inter text-lg font-semibold" style={{ color: tribeAccent }}>
                {styleResult?.tribe || "Not assigned yet"}
              </p>
            </div>
            <div className="rounded-xl border border-[#2A2A2A] bg-[#171717] p-4">
              <p className="mb-1 text-xs font-inter uppercase tracking-[0.15em] text-gray-500">
                Recommended Size
              </p>
              <p className="font-inter text-lg text-white">{styleResult?.recommended_size || "-"}</p>
            </div>
            <div className="rounded-xl border border-[#2A2A2A] bg-[#171717] p-4">
              <p className="mb-1 text-xs font-inter uppercase tracking-[0.15em] text-gray-500">Best Cut</p>
              <p className="font-inter text-lg text-white">{styleResult?.best_cut || "-"}</p>
            </div>
          </div>
          <p className="mt-5 font-inter text-sm italic leading-relaxed text-gray-400">
            {styleResult?.description || "Your personal style description will appear after your quiz result is saved."}
          </p>
        </section>

        <section className="rounded-2xl border border-[#262626] bg-card p-6 md:p-8">
          <h2 className="mb-5 text-4xl font-bebas">ORDER HISTORY</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr className="border-b border-[#2A2A2A] text-left">
                  <th className="px-3 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Date</th>
                  <th className="px-3 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Product</th>
                  <th className="px-3 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Size</th>
                  <th className="px-3 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Amount</th>
                  <th className="px-3 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 font-inter text-sm text-gray-500">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const badge = getStatusBadge(order.status);
                    return (
                      <tr key={order.id} className="border-b border-[#212121]">
                        <td className="px-3 py-4 font-inter text-sm text-gray-300">{formatDate(order.created_at)}</td>
                        <td className="px-3 py-4 font-inter text-sm text-white">
                          {order.product_id ? productNames[order.product_id] || "Product" : "Product"}
                        </td>
                        <td className="px-3 py-4 font-inter text-sm text-gray-300">{order.size_selected || "-"}</td>
                        <td className="px-3 py-4 font-inter text-sm text-gray-300">
                          Rs {order.total_amount ?? 0}
                        </td>
                        <td className="px-3 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-10 flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-[#3A3A3A] bg-[#171717] px-6 py-3 font-inter text-sm font-semibold text-white transition hover:border-purple hover:text-purple"
          >
            LOGOUT
          </button>
        </div>
      </div>
    </main>
  );
}
