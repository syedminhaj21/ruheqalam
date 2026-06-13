import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getArtPieceById } from "@/lib/art";
import { ArtDetailClient } from "@/components/art/ArtDetailClient";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ArtDetailPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const art = await getArtPieceById(id);
  if (!art) notFound();

  return <ArtDetailClient art={art} locale={locale} />;
}
