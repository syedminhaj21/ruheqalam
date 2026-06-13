import Image from "next/image";
import Link from "next/link";
import { optimizeImageUrl, splitMediaUrls } from "@/lib/cloudinary";
import type { ArtPiecePublic } from "@/types/database";

type ArtCardProps = {
  art: ArtPiecePublic;
  locale: string;
};

export function ArtCard({ art, locale }: ArtCardProps) {
  const { images } = splitMediaUrls(art.media_urls);
  const cover = images[0] ?? art.media_urls[0];

  return (
    <Link
      href={`/${locale}/art/${art.id}`}
      className="group block overflow-hidden rounded-xl border border-brand-gold/20 bg-oatmeal-muted transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-black/5">
        {cover ? (
          <Image
            src={optimizeImageUrl(cover, 600)}
            alt={art.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : null}
      </div>
      <div className="p-4">
        <h2 className="font-medium leading-snug">{art.title}</h2>
        {art.tags.length > 0 && (
          <p className="mt-1 line-clamp-1 text-xs text-brand-taupe">{art.tags.join(" · ")}</p>
        )}
      </div>
    </Link>
  );
}
