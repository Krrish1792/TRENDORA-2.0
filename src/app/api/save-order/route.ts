import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";

type SaveOrderPayload = {
  userId?: string;
  productId?: string;
  sizeSelected?: string;
  quantity?: number;
  totalAmount?: number;
  shippingAddress?: Record<string, unknown>;
};

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  let payload: SaveOrderPayload;
  try {
    payload = (await request.json()) as SaveOrderPayload;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const { userId, productId, sizeSelected, quantity, totalAmount, shippingAddress } = payload;

  if (userId && userId !== session.user.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  if (
    !productId ||
    !sizeSelected ||
    !quantity ||
    quantity < 1 ||
    totalAmount === undefined ||
    !shippingAddress
  ) {
    return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("orders")
    .insert({
      user_id: session.user.id,
      product_id: productId,
      size_selected: sizeSelected,
      quantity,
      total_amount: totalAmount,
      shipping_address: shippingAddress,
      status: "payment_pending",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  const { data: productData } = await supabase
    .from("products")
    .select("name, tribe")
    .eq("id", productId)
    .maybeSingle();

  const customerName =
    typeof shippingAddress.fullName === "string" && shippingAddress.fullName.trim()
      ? shippingAddress.fullName.trim()
      : "Member";

  const emailPayload = {
    to: session.user.email,
    customerName,
    tribe: productData?.tribe || "TRENDORA",
    orderId: data.id,
    productName: productData?.name || "Trendora Drop Product",
    amount: totalAmount,
  };

  if (session.user.email) {
    try {
      const sendEmailUrl = new URL("/api/send-email", request.url).toString();
      await fetch(sendEmailUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailPayload),
      });
    } catch (sendEmailError) {
      console.error("[save-order] Failed to send confirmation email:", sendEmailError);
    }
  }

  return NextResponse.json({ success: true, orderId: data.id });
}

