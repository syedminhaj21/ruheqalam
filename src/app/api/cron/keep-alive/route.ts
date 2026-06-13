import { NextResponse } from "next/server";
import { sqlRead } from "@/lib/db";
import { env } from "@/config/env";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");

  if (secret !== env.CRON_SECRET) {
    return new NextResponse("Unauthorized Execution", { status: 401 });
  }

  try {
    await sqlRead`SELECT id FROM ruheqalam.art_pieces LIMIT 1`;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[keep-alive] failed", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
