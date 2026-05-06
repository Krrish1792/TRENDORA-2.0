import { NextResponse } from "next/server";
import { ensureAdminOrUnauthorized } from "@/lib/adminServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function parseSizes(value: string | null) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function imagePathFromUrl(url: string | null | undefined) {
  if (!url) return null;
  const marker = "/storage/v1/object/public/products/";
  const index = url.indexOf(marker);
  if (index < 0) return null;
  return decodeURIComponent(url.slice(index + marker.length));
}

export async function GET() {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const { data, error } = await supabaseAdmin
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, products: data || [] });
}

export async function POST(request: Request) {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  const tribe = String(formData.get("tribe") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock") || 0);
  const isActive = String(formData.get("isActive")) === "true";
  const sizes = parseSizes(String(formData.get("sizes") || "[]"));
  const image = formData.get("image");

  if (!name || !tribe || !description || !price || Number.isNaN(price)) {
    return NextResponse.json({ success: false, error: "Missing required product fields" }, { status: 400 });
  }

  if (!(image instanceof File)) {
    return NextResponse.json({ success: false, error: "Product image is required" }, { status: 400 });
  }

  const fileExt = image.name.split(".").pop() || "jpg";
  const fileName = `admin/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
  const fileBuffer = Buffer.from(await image.arrayBuffer());

  const { error: uploadError } = await supabaseAdmin.storage.from("products").upload(fileName, fileBuffer, {
    contentType: image.type || "image/jpeg",
    upsert: false,
  });
  if (uploadError) {
    return NextResponse.json({ success: false, error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = supabaseAdmin.storage.from("products").getPublicUrl(fileName);
  const imageUrl = urlData.publicUrl;

  const { data, error } = await supabaseAdmin
    .from("products")
    .insert({
      name,
      tribe,
      image_url: imageUrl,
      price,
      description,
      sizes,
      stock: Number.isNaN(stock) ? 0 : stock,
      is_active: isActive,
    })
    .select("*")
    .single();

  if (error) {
    await supabaseAdmin.storage.from("products").remove([fileName]);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, product: data });
}

export async function PUT(request: Request) {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const formData = await request.formData();
  const id = String(formData.get("id") || "");
  if (!id) {
    return NextResponse.json({ success: false, error: "Product id is required" }, { status: 400 });
  }

  const name = String(formData.get("name") || "").trim();
  const tribe = String(formData.get("tribe") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock") || 0);
  const isActive = String(formData.get("isActive")) === "true";
  const sizes = parseSizes(String(formData.get("sizes") || "[]"));
  const image = formData.get("image");

  const { data: existingProduct } = await supabaseAdmin
    .from("products")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  let imageUrl = (existingProduct as { image_url?: string | null } | null)?.image_url || null;
  let uploadedPath: string | null = null;

  if (image instanceof File && image.size > 0) {
    const fileExt = image.name.split(".").pop() || "jpg";
    uploadedPath = `admin/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
    const fileBuffer = Buffer.from(await image.arrayBuffer());
    const { error: uploadError } = await supabaseAdmin.storage.from("products").upload(uploadedPath, fileBuffer, {
      contentType: image.type || "image/jpeg",
      upsert: false,
    });
    if (uploadError) {
      return NextResponse.json({ success: false, error: uploadError.message }, { status: 500 });
    }
    const { data: urlData } = supabaseAdmin.storage.from("products").getPublicUrl(uploadedPath);
    imageUrl = urlData.publicUrl;
  }

  const { data, error } = await supabaseAdmin
    .from("products")
    .update({
      name,
      tribe,
      description,
      price: Number.isNaN(price) ? 0 : price,
      stock: Number.isNaN(stock) ? 0 : stock,
      is_active: isActive,
      sizes,
      image_url: imageUrl,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    if (uploadedPath) await supabaseAdmin.storage.from("products").remove([uploadedPath]);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  const existingPath = imagePathFromUrl((existingProduct as { image_url?: string | null } | null)?.image_url);
  if (uploadedPath && existingPath) {
    await supabaseAdmin.storage.from("products").remove([existingPath]);
  }

  return NextResponse.json({ success: true, product: data });
}

export async function DELETE(request: Request) {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  let payload: { id?: string; imageUrl?: string };
  try {
    payload = (await request.json()) as { id?: string; imageUrl?: string };
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!payload.id) {
    return NextResponse.json({ success: false, error: "Product id is required" }, { status: 400 });
  }

  const { error } = await supabaseAdmin.from("products").delete().eq("id", payload.id);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  const filePath = imagePathFromUrl(payload.imageUrl);
  if (filePath) {
    await supabaseAdmin.storage.from("products").remove([filePath]);
  }

  return NextResponse.json({ success: true });
}
