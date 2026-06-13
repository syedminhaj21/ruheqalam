import { StudioGatewayForm } from "@/components/studio/StudioGatewayForm";
import { StudioInventory } from "@/components/studio/StudioInventory";
import { StudioLocalizationToggle } from "@/components/studio/StudioLocalizationToggle";
import { StudioLoginForm } from "@/components/studio/StudioLoginForm";
import { createClient, isStudioAdmin } from "@/lib/supabase/server";
import { getAppSettings } from "@/lib/settings";
import { sqlRead } from "@/lib/db";

export const metadata = {
  title: "Studio Gateway — Ruheqalam",
  robots: { index: false, follow: false },
};

type StudioArtPiece = {
  id: string;
  title: string;
  tags: string[];
  media_urls: string[];
  created_at: string;
  is_hidden: boolean;
};

export default async function StudioGatewayPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const isAdmin = isStudioAdmin(user ?? null);

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-cream-light text-brand-bronze">
        <header className="border-b border-brand-gold/20 px-6 py-6 lg:px-12">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-bronze brand-serif">Studio login</h1>
          <p className="mt-1 text-sm text-brand-taupe">
            Enter your Supabase administrator credentials to manage artwork and app settings.
          </p>
        </header>
        <div className="mx-auto mt-10 max-w-3xl px-6 lg:px-12">
          {user && !isAdmin ? (
            <p className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              You are signed in as {user.email}. Sign in with the studio administrator account to access this portal.
            </p>
          ) : null}
          <StudioLoginForm />
        </div>
      </div>
    );
  }

  const rows = await sqlRead<
    Array<{
      id: bigint | number | string;
      title: string;
      tags: string[];
      media_urls: string[];
      created_at: Date | string;
      is_hidden: boolean;
    }>
  >`
    SELECT id, title, tags, media_urls, created_at, is_hidden
    FROM ruheqalam.art_pieces
    ORDER BY created_at DESC
  `;

  const pieces: StudioArtPiece[] = rows.map((row) => ({
    id: String(row.id),
    title: row.title,
    tags: row.tags ?? [],
    media_urls: row.media_urls ?? [],
    created_at:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    is_hidden: row.is_hidden,
  }));

  const settings = await getAppSettings();

  return (
    <div className="min-h-screen bg-cream-light text-brand-bronze">
      <header className="border-b border-brand-gold/20 px-6 py-6 lg:px-12">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-brand-bronze brand-serif">Studio Console</h1>
            <p className="mt-1 text-sm text-brand-taupe">
              Manage artwork, inventory visibility, media assets, and localization state.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1.6fr_0.8fr] lg:px-12">
        <section id="create" className="space-y-4">
          <div className="rounded-3xl border border-brand-gold/20 bg-oatmeal-muted p-6">
            <h2 className="text-xl font-semibold text-brand-bronze brand-serif">Create Artwork</h2>
            <p className="mt-2 text-sm text-brand-taupe">
              Publish new artwork with up to three images and one video.
            </p>
          </div>
          <StudioGatewayForm />
        </section>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-brand-gold/20 bg-oatmeal-muted p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-brand-bronze brand-serif">Studio settings</h2>
                <p className="mt-2 text-sm text-brand-taupe">
                  Toggle public localization routing and manage gallery configuration.
                </p>
              </div>
            </div>

            <div id="localization" className="mt-6">
              <StudioLocalizationToggle enabled={settings.localization.show_selector} compact />
            </div>
          </div>
        </aside>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-12 lg:px-12">
        <div id="inventory" className="mt-8">
          <StudioInventory pieces={pieces} />
        </div>
      </div>
    </div>
  );
}
