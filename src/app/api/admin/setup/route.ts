import { NextResponse } from "next/server";
import { ensureAdminOrUnauthorized } from "@/lib/adminServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST() {
  const unauthorized = ensureAdminOrUnauthorized();
  if (unauthorized) return unauthorized;

  const { data: bucketList, error: bucketListError } = await supabaseAdmin.storage.listBuckets();
  if (bucketListError) {
    return NextResponse.json({ success: false, error: bucketListError.message }, { status: 500 });
  }

  const hasProductsBucket = (bucketList || []).some((bucket) => bucket.name === "products");
  const hasContentBucket = (bucketList || []).some((bucket) => bucket.name === "content");
  if (!hasProductsBucket) {
    const { error: createBucketError } = await supabaseAdmin.storage.createBucket("products", {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024,
    });
    if (createBucketError) {
      return NextResponse.json({ success: false, error: createBucketError.message }, { status: 500 });
    }
  }

  if (!hasContentBucket) {
    const { error: createBucketError } = await supabaseAdmin.storage.createBucket("content", {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
    });
    if (createBucketError) {
      return NextResponse.json({ success: false, error: createBucketError.message }, { status: 500 });
    }
  }

  return NextResponse.json({
    success: true,
    message:
      hasProductsBucket && hasContentBucket
        ? "Products and content buckets already exist"
        : "Storage buckets are ready",
  });
}
