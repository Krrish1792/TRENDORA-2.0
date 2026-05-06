import { NextResponse } from "next/server";
import { ensureAdminOrUnauthorized } from "@/lib/adminServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const [{ data: usersData, error: usersError }, { count: ordersCount, error: ordersError }, { data: revenueRows, error: revenueError }, { count: productsCount, error: productsError }] =
    await Promise.all([
      supabaseAdmin.auth.admin.listUsers(),
      supabaseAdmin.from("orders").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("orders").select("total_amount").eq("status", "confirmed"),
      supabaseAdmin.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    ]);

  if (usersError || ordersError || revenueError || productsError) {
    return NextResponse.json(
      {
        success: false,
        error: usersError?.message || ordersError?.message || revenueError?.message || productsError?.message,
      },
      { status: 500 },
    );
  }

  const totalRevenue = (revenueRows || []).reduce((sum, row) => {
    const amount = Number((row as { total_amount?: number | string | null }).total_amount || 0);
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);

  return NextResponse.json({
    success: true,
    stats: {
      totalUsers: usersData.users.length,
      totalOrders: ordersCount || 0,
      totalRevenue,
      activeProducts: productsCount || 0,
    },
  });
}
