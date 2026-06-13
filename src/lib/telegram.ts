import { env } from "@/config/env";

type EnquiryNotification = {
  name: string;
  email: string;
  message: string;
  artPieceTitle?: string | null;
  artPieceId?: string | null;
};

export async function sendTelegramEnquiryNotification(
  payload: EnquiryNotification,
): Promise<void> {
  const lines = [
    "🎨 New enquiry — Ruheqalam",
    "",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.artPieceTitle
      ? `Artwork: ${payload.artPieceTitle} (${payload.artPieceId})`
      : "Artwork: General enquiry",
    "",
    "Message:",
    payload.message,
  ];

  const response = await fetch(
    `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: lines.join("\n"),
        parse_mode: undefined,
      }),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram API error: ${response.status} ${body}`);
  }
}
