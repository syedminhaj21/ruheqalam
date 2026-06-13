"use server";

import { z } from "zod";
import { sqlRead } from "@/lib/db";
import type { SearchResult } from "@/types/database";
import { formatArtPieceId } from "@/types/database";

const searchSchema = z.object({
  query: z.string().trim().min(1).max(100),
});

export async function searchArtPieces(query: string): Promise<SearchResult[]> {
  const parsed = searchSchema.safeParse({ query });
  if (!parsed.success) {
    return [];
  }

  try {
    const rows = await sqlRead<
      { id: bigint | number; title: string; tags: string[] }[]
    >`
      SELECT id, title, tags
      FROM ruheqalam.search_art_pieces(${parsed.data.query})
    `;

    return rows.map((row) => ({
      id: formatArtPieceId(BigInt(row.id)),
      title: row.title,
      tags: row.tags ?? [],
    }));
  } catch (err) {
    console.error("[search] query failed", err);
    return [];
  }
}
