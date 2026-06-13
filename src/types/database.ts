/** bigint primary keys are serialized as strings in the app layer */
export type ArtPieceId = string;

export type ArtPiece = {
  id: ArtPieceId;
  title: string;
  description: string | null;
  /** Stored for internal use only — never render in UI */
  price: number | null;
  media_urls: string[];
  tags: string[];
  created_at: string;
};

export type ArtPiecePublic = Omit<ArtPiece, "price">;

export function toPublicArtPiece(art: ArtPiece): ArtPiecePublic {
  const { price: _price, ...publicFields } = art;
  return publicFields;
}

export type SearchResult = Pick<ArtPiecePublic, "id" | "title" | "tags">;

export function parseArtPieceId(id: string): bigint | null {
  if (!/^\d+$/.test(id)) return null;
  try {
    return BigInt(id);
  } catch {
    return null;
  }
}

export function formatArtPieceId(id: bigint | number): ArtPieceId {
  return String(id);
}
