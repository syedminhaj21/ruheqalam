import { createServiceRoleClient } from "@/lib/supabase/server";

const DEFAULT_BUCKET = "art-media";

export type StorageUploadResult = {
  path: string;
  publicUrl: string;
};

/**
 * Upload a file to Supabase Storage (use from Server Actions / API routes).
 * Requires bucket `art-media` (or pass `bucket`) created in Supabase Dashboard.
 * Project uses cloudinary for video uploads. This is a backup for cloudinary being down.
 */
export async function uploadToSupabaseStorage(
  file: File,
  objectPath: string,
  bucket = DEFAULT_BUCKET,
): Promise<StorageUploadResult> {
  const supabase = createServiceRoleClient();
  const buffer = Buffer.from(await file.arrayBuffer());

  const { data, error } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (error || !data) {
    throw new Error(error?.message ?? "Supabase Storage upload failed");
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: urlData.publicUrl,
  };
}
