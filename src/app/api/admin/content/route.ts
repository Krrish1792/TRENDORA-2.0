import { NextResponse } from "next/server";
import { ensureAdminOrUnauthorized } from "@/lib/adminServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const IMAGE_KEYS = new Set([
  "hero_image_url",
  "collection_street_url",
  "collection_oversized_url",
  "collection_minimal_url",
  "featured_drop_1_url",
  "featured_drop_2_url",
  "featured_drop_3_url",
  "featured_drop_4_url",
]);

const TEXT_KEYS = new Set(["featured_drop_label", "instagram_url", "twitter_url", "footer_tagline"]);

const FILE_NAME_BY_KEY: Record<string, string> = {
  hero_image_url: "hero-model",
  collection_street_url: "collection-street",
  collection_oversized_url: "collection-oversized",
  collection_minimal_url: "collection-minimal",
  featured_drop_1_url: "featured-drop-1",
  featured_drop_2_url: "featured-drop-2",
  featured_drop_3_url: "featured-drop-3",
  featured_drop_4_url: "featured-drop-4",
};

const ASPECT_RATIO_BY_KEY: Record<string, string> = {
  hero_image_url: "hero_image_ratio",
  collection_street_url: "collection_street_ratio",
  collection_oversized_url: "collection_oversized_ratio",
  collection_minimal_url: "collection_minimal_ratio",
  featured_drop_1_url: "featured_drop_1_ratio",
  featured_drop_2_url: "featured_drop_2_ratio",
  featured_drop_3_url: "featured_drop_3_ratio",
  featured_drop_4_url: "featured_drop_4_ratio",
};

const VALID_ASPECT_RATIOS = new Set(["original", "square", "portrait", "landscape", "widescreen"]);

function getExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() || "jpg";
}

async function upsertSetting(key: string, value: string) {
  return supabaseAdmin
    .from("content_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
}

export async function GET() {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const { data, error } = await supabaseAdmin
    .from("content_settings")
    .select("key, value, updated_at")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        hint: "If content_settings table is missing, create it in Supabase SQL Editor.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true, settings: data || [] });
}

export async function POST(request: Request) {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const formData = await request.formData();
  const key = String(formData.get("key") || "");
  if (!key) {
    return NextResponse.json({ success: false, error: "Setting key is required" }, { status: 400 });
  }

  if (IMAGE_KEYS.has(key)) {
    const imageFile = formData.get("image");
    if (!(imageFile instanceof File)) {
      return NextResponse.json({ success: false, error: "Image file is required" }, { status: 400 });
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: "Image must be 5MB or smaller" }, { status: 400 });
    }

    const ext = getExtension(imageFile.name);
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
      return NextResponse.json({ success: false, error: "Only jpg, png, webp images are allowed" }, { status: 400 });
    }

    const filePath = `${FILE_NAME_BY_KEY[key]}.${ext}`;
    const fileBuffer = Buffer.from(await imageFile.arrayBuffer());
    const incomingAspectRatio = String(formData.get("aspect_ratio") || "original").toLowerCase();
    const aspectRatio = VALID_ASPECT_RATIOS.has(incomingAspectRatio) ? incomingAspectRatio : "original";

    const { error: uploadError } = await supabaseAdmin.storage.from("content").upload(filePath, fileBuffer, {
      contentType: imageFile.type || "image/jpeg",
      upsert: true,
    });
    if (uploadError) {
      return NextResponse.json({ success: false, error: uploadError.message }, { status: 500 });
    }

    const { data: urlData } = supabaseAdmin.storage.from("content").getPublicUrl(filePath);
    const { error: saveError } = await upsertSetting(key, urlData.publicUrl);
    if (saveError) {
      return NextResponse.json({ success: false, error: saveError.message }, { status: 500 });
    }

    const aspectRatioKey = ASPECT_RATIO_BY_KEY[key];
    if (aspectRatioKey) {
      const { error: ratioSaveError } = await upsertSetting(aspectRatioKey, aspectRatio);
      if (ratioSaveError) {
        return NextResponse.json({ success: false, error: ratioSaveError.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      key,
      value: urlData.publicUrl,
      aspect_ratio_key: aspectRatioKey,
      aspect_ratio_value: aspectRatio,
    });
  }

  if (TEXT_KEYS.has(key)) {
    const value = String(formData.get("value") || "").trim();
    const { error } = await upsertSetting(key, value);
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, key, value });
  }

  return NextResponse.json({ success: false, error: "Unsupported content key" }, { status: 400 });
}
