import { NextResponse } from "next/server";
import { ensureAdminOrUnauthorized } from "@/lib/adminServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const { data, error } = await supabaseAdmin
    .from("style_results")
    .select(
      `
      id,
      user_id,
      style_dna,
      tribe,
      created_at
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

  const users = (data || []).map((row) => {
    const item = row as { user_id?: string | null };
    return {
      ...row,
      email: item.user_id ? emailByUserId.get(item.user_id) || "Unknown" : "Unknown",
    };
  });

  return NextResponse.json({ success: true, users });
}
