import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin.from("content_settings").select("key, value");
  if (error) {
    return NextResponse.json({ success: false, error: error.message, settings: [] }, { status: 200 });
  }

  return NextResponse.json({ success: true, settings: data || [] });
}
