import { sqlRead } from "@/lib/db";
import type { ArtPiece, ArtPiecePublic } from "@/types/database";
import { formatArtPieceId, parseArtPieceId, toPublicArtPiece } from "@/types/database";

type ArtRow = {
  id: bigint | number | string;
  title: string;
  description: string | null;
  media_urls: string[];
  tags: string[];
  created_at: Date | string;
};

function mapPublicRow(row: ArtRow): ArtPiecePublic {
  return {
    id: formatArtPieceId(BigInt(row.id)),
    title: row.title,
    description: row.description,
    media_urls: row.media_urls,
    tags: row.tags ?? [],
    created_at:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export async function getAllArtPieces(): Promise<ArtPiecePublic[]> {
  try {
    const rows = await sqlRead<ArtRow[]>`
      SELECT id, title, description, media_urls, tags, created_at
      FROM ruheqalam.art_pieces
      WHERE NOT is_hidden
      ORDER BY created_at DESC
    `;
    return rows.map(mapPublicRow);
  } catch (err) {
    console.error("[art] fetch all failed", err);
    return [];
  }
}

export async function getArtPieceById(id: string): Promise<ArtPiecePublic | null> {
  const numericId = parseArtPieceId(id);
  if (numericId === null) return null;

  try {
    const rows = await sqlRead<ArtRow[]>`
      SELECT id, title, description, media_urls, tags, created_at
      FROM ruheqalam.art_pieces
      WHERE id = ${String(numericId)}
      AND NOT is_hidden
      LIMIT 1
    `;
    const row = rows[0];
    return row ? mapPublicRow(row) : null;
  } catch (err) {
    console.error("[art] fetch by id failed", err);
    return null;
  }
}

export async function getArtPieceWithPrice(id: string): Promise<ArtPiece | null> {
  const numericId = parseArtPieceId(id);
  if (numericId === null) return null;

  try {
    const rows = await sqlRead<(ArtRow & { price: string | number | null })[]>`
      SELECT id, title, description, price, media_urls, tags, created_at
      FROM ruheqalam.art_pieces
      WHERE id = ${String(numericId)}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      ...mapPublicRow(row),
      price: row.price === null ? null : Number(row.price),
    };
  } catch (err) {
    console.error("[art] fetch with price failed", err);
    return null;
  }
}

export async function getArtTitleById(id: string): Promise<string | null> {
  const numericId = parseArtPieceId(id);
  if (numericId === null) return null;

  try {
    const rows = await sqlRead<{ title: string }[]>`
      SELECT title FROM ruheqalam.art_pieces WHERE id = ${String(numericId)} LIMIT 1
    `;
    return rows[0]?.title ?? null;
  } catch {
    return null;
  }
}

export function stripPriceFromList(items: ArtPiece[]): ArtPiecePublic[] {
  return items.map(toPublicArtPiece);
}
