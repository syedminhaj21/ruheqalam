"use server";

import { z } from "zod";
import { sqlWrite } from "@/lib/db";
import { getArtTitleById } from "@/lib/art";
import { sendTelegramEnquiryNotification } from "@/lib/telegram";
import { sendEnquiryEmail } from "@/lib/resend";
import { parseArtPieceId } from "@/types/database";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(5000),
  artPieceId: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export type EnquiryFormState = {
  success: boolean;
  message: string;
};

export async function submitEnquiry(
  _prevState: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
    artPieceId: formData.get("artPieceId") || null,
  };

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your details and try again.",
    };
  }

  const { name, email, message, artPieceId } = parsed.data;

  try {
    let artPieceTitle: string | null = null;
    let artPieceIdBigint: bigint | null = null;

    if (artPieceId) {
      const numericId = parseArtPieceId(artPieceId);
      if (numericId === null) {
        return {
          success: false,
          message: "The selected artwork could not be found.",
        };
      }
      artPieceTitle = await getArtTitleById(artPieceId);
      if (!artPieceTitle) {
        return {
          success: false,
          message: "The selected artwork could not be found.",
        };
      }
      artPieceIdBigint = numericId;
    }

    await sqlWrite`
      SELECT ruheqalam.create_enquiry(
        ${name},
        ${email},
        ${message},
        ${artPieceIdBigint === null ? null : String(artPieceIdBigint)}
      )
    `;

    await Promise.all([
      sendTelegramEnquiryNotification({
        name,
        email,
        message,
        artPieceTitle,
        artPieceId: artPieceId ?? null,
      }),
      sendEnquiryEmail({
        name,
        email,
        message,
        artPieceTitle,
      }),
    ]);

    return {
      success: true,
      message: "Thank you. Your enquiry has been sent successfully.",
    };
  } catch (err) {
    console.error("[enquiry] pipeline failed", err);
    return {
      success: false,
      message: "Something went wrong. Please try again later.",
    };
  }
}
