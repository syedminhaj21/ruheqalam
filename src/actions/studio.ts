"use server";

import { z } from "zod";
import { sqlWrite } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { uploadToCloudinary } from "@/lib/cloudinary-admin";

const studioSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(5000).optional(),
  price: z.coerce.number().nonnegative().optional(),
  tags: z.string().trim().optional(),
});

const idSchema = z.object({
  id: z.string().min(1),
});

const hideArtworkSchema = z.object({
  id: z.string().min(1),
  hidden: z.enum(["true", "false"]),
});

const replaceArtworkSchema = z.object({
  id: z.string().min(1),
});

export type StudioFormState = {
  success: boolean;
  message: string;
};

async function ensureAuthenticated() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

export async function createArtPiece(
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await ensureAuthenticated();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = studioSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    price: formData.get("price") || undefined,
    tags: formData.get("tags") ?? "",
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid artwork metadata." };
  }

  const imageFiles = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, 3);
  const videoFile = formData.get("video");
  const video =
    videoFile instanceof File && videoFile.size > 0 ? videoFile : null;

  if (imageFiles.length === 0) {
    return { success: false, message: "Upload at least one image." };
  }

    try {
    const mediaUrls: string[] = [];
    // create a safe folder name from the title
    const safeTitle = parsed.data.title.replace(/[\/]+/g, "-").trim();
    const folderBase = `${safeTitle}/highres`;
    for (const file of imageFiles) {
      mediaUrls.push(await uploadToCloudinary(file, folderBase));
    }
    if (video) {
      mediaUrls.push(await uploadToCloudinary(video, folderBase));
    }

    const tags = parsed.data.tags
      ? parsed.data.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    await sqlWrite`
      INSERT INTO ruheqalam.art_pieces (title, description, price, media_urls, tags)
      VALUES (
        ${parsed.data.title},
        ${parsed.data.description || null},
        ${parsed.data.price ?? null},
        ${mediaUrls},
        ${tags}
      )
    `;

    return { success: true, message: "Artwork published successfully." };
  } catch (err) {
    console.error("[studio] create failed", err);
    return { success: false, message: "Could not publish artwork. Try again." };
  }
}

export async function hideArtwork(
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await ensureAuthenticated();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = hideArtworkSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    hidden: String(formData.get("hidden") ?? "false"),
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid visibility request." };
  }

  try {
    await sqlWrite`
      UPDATE ruheqalam.art_pieces
      SET is_hidden = ${parsed.data.hidden === "true"}
      WHERE id = ${parsed.data.id}
    `;

    return {
      success: true,
      message: parsed.data.hidden === "true" ? "Artwork hidden." : "Artwork is now visible.",
    };
  } catch (err) {
    console.error("[studio] hide failed", err);
    return { success: false, message: "Could not update visibility." };
  }
}

export async function deleteArtwork(
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await ensureAuthenticated();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = idSchema.safeParse({ id: String(formData.get("id") ?? "") });
  if (!parsed.success) {
    return { success: false, message: "Invalid artwork identifier." };
  }

  try {
    await sqlWrite`
      DELETE FROM ruheqalam.art_pieces
      WHERE id = ${parsed.data.id}
    `;

    return { success: true, message: "Artwork deleted successfully." };
  } catch (err) {
    console.error("[studio] delete failed", err);
    return { success: false, message: "Could not delete artwork." };
  }
}

export async function replaceArtworkMedia(
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await ensureAuthenticated();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = replaceArtworkSchema.safeParse({ id: String(formData.get("id") ?? "") });
  if (!parsed.success) {
    return { success: false, message: "Invalid artwork identifier." };
  }

  const files = formData
    .getAll("media")
    .filter((file): file is File => file instanceof File && file.size > 0)
    .slice(0, 4);

  if (files.length === 0) {
    return { success: false, message: "Upload at least one replacement file." };
  }

  try {
    const mediaUrls: string[] = [];
    for (const file of files) {
      mediaUrls.push(await uploadToCloudinary(file));
    }

    await sqlWrite`
      UPDATE ruheqalam.art_pieces
      SET media_urls = ${mediaUrls}
      WHERE id = ${parsed.data.id}
    `;

    return { success: true, message: "Media assets updated successfully." };
  } catch (err) {
    console.error("[studio] replace media failed", err);
    return { success: false, message: "Could not update media assets." };
  }
}
