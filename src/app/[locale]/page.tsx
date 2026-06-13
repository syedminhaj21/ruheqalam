import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAllArtPieces } from "@/lib/art";
import { ArtCard } from "@/components/gallery/ArtCard";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const pieces = await getAllArtPieces();

  return (
    <section>
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-brand-taupe">{t("subtitle")}</p>
      </header>

      {pieces.length === 0 ? (
        <p className="text-brand-taupe">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pieces.map((art) => (
            <ArtCard key={art.id} art={art} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}
