import { NextResponse } from "next/server";
import { ensureAdminOrUnauthorized } from "@/lib/adminServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const { data, error } = await supabaseAdmin
    .from("orders")
    .select(
      `
      *,
      products (name, tribe, image_url)
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  const { data: usersData, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
  if (usersError) {
    return NextResponse.json({ success: false, error: usersError.message }, { status: 500 });
  }

  const emailByUserId = new Map<string, string>();
  for (const user of usersData.users) {
    if (user.id && user.email) {
      emailByUserId.set(user.id, user.email);
    }
  }

  const orders = (data || []).map((order) => {
    const row = order as { user_id?: string | null };
    return {
      ...order,
      customer_email: row.user_id ? emailByUserId.get(row.user_id) || "Unknown" : "Unknown",
    };
  });

  return NextResponse.json({ success: true, orders });
}

export async function PATCH(request: Request) {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  let payload: { id?: string; status?: string };
  try {
    payload = (await request.json()) as { id?: string; status?: string };
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!payload.id || !payload.status) {
    return NextResponse.json({ success: false, error: "Missing id or status" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({ status: payload.status })
    .eq("id", payload.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, order: data });
}
