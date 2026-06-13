import { Resend } from "resend";
import { env } from "@/config/env";
import { EnquiryEmail } from "@/emails/EnquiryEmail";

const CONTACT_EMAIL = "contactus@ruheqalam.art";

export function getResendClient(): Resend {
  return new Resend(env.RESEND_API_KEY);
}

type EnquiryEmailPayload = {
  name: string;
  email: string;
  message: string;
  artPieceTitle?: string | null;
};

export async function sendEnquiryEmail(payload: EnquiryEmailPayload): Promise<void> {
  const resend = getResendClient();
  const from = env.RESEND_FROM_EMAIL ?? "Ruheqalam <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from,
    to: CONTACT_EMAIL,
    replyTo: payload.email,
    subject: `New enquiry from ${payload.name}`,
    react: EnquiryEmail({
      name: payload.name,
      email: payload.email,
      message: payload.message,
      artPieceTitle: payload.artPieceTitle,
    }),
  });

  if (error) {
    throw new Error(error.message);
  }
}
