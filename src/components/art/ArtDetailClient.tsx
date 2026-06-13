"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ArtCarousel } from "@/components/gallery/ArtCarousel";
import { EnquiryDrawer } from "@/components/enquiry/EnquiryDrawer";
import type { ArtPiecePublic } from "@/types/database";

type ArtDetailClientProps = {
  art: ArtPiecePublic;
  locale: string;
};

export function ArtDetailClient({ art, locale }: ArtDetailClientProps) {
  const t = useTranslations("art");
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <Link
        href={`/${locale}`}
        className="inline-block text-sm text-brand-taupe transition-colors hover:text-brand-gold"
      >
        ← {t("back")}
      </Link>

      <ArtCarousel mediaUrls={art.media_urls} title={art.title} />

      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-brand-bronze brand-serif">{art.title}</h1>
        {art.description ? (
          <p className="leading-relaxed text-brand-taupe">{art.description}</p>
        ) : null}
        {art.tags.length > 0 && (
          <p className="text-sm">
            <span className="font-medium">{t("tags")}: </span>
            <span className="text-brand-taupe">{art.tags.join(", ")}</span>
          </p>
        )}
      </header>

      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="min-h-[48px] w-full rounded-lg bg-brand-gold px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 lg:w-auto"
      >
        {t("enquire")}
      </button>

      <EnquiryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        artPieceId={art.id}
        artPieceTitle={art.title}
      />
    </article>
  );
}
