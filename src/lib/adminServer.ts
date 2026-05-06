import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isAdminAuthenticated } from "@/lib/admin";

export function ensureAdminOrUnauthorized() {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  if (!isAdminAuthenticated(token)) {
    return NextResponse.json({ success: false, error: "Unauthorized admin access" }, { status: 401 });
  }
  return null;
}
