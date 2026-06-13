"use client";

import { useEffect, type ChangeEvent } from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { deleteArtwork, hideArtwork, replaceArtworkMedia } from "@/actions/studio";

type ArtPieceInventory = {
  id: string;
  title: string;
  tags: string[];
  media_urls: string[];
  created_at: string;
  is_hidden: boolean;
};

export function StudioInventory({ pieces }: { pieces: ArtPieceInventory[] }) {
  const router = useRouter();
  const [hideState, hideAction, hidePending] = useActionState(hideArtwork, {
    success: false,
    message: "",
  });
  const [deleteState, deleteAction, deletePending] = useActionState(deleteArtwork, {
    success: false,
    message: "",
  });
  const [replaceState, replaceAction, replacePending] = useActionState(replaceArtworkMedia, {
    success: false,
    message: "",
  });

  useEffect(() => {
    if (hideState.success || deleteState.success || replaceState.success) {
      router.refresh();
    }
  }, [hideState.success, deleteState.success, replaceState.success, router]);

  const onHideToggle = (id: string, hidden: boolean) => {
    const formData = new FormData();
    formData.set("id", id);
    formData.set("hidden", String(hidden));
    hideAction(formData);
  };

  const onDelete = (id: string) => {
    if (!window.confirm("Delete this artwork permanently?")) {
      return;
    }
    const formData = new FormData();
    formData.set("id", id);
    deleteAction(formData);
  };

  const onReplace = (event: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      return;
    }

    const formData = new FormData();
    formData.set("id", id);
    for (const file of Array.from(files)) {
      formData.append("media", file);
    }
    replaceAction(formData);
  };

  return (
    <section className="space-y-6 rounded-3xl border border-brand-gold/20 bg-oatmeal-muted p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-brand-bronze">Art inventory</h2>
          <p className="mt-1 text-sm text-brand-taupe">
            Review existing pieces, toggle visibility, delete records, or replace media assets.
          </p>
        </div>
        <div className="text-sm text-brand-taupe">
          {hidePending || deletePending || replacePending ? "Updating…" : "Ready"}
        </div>
      </div>

      {pieces.length === 0 ? (
        <p className="text-sm text-brand-taupe">No artwork found yet.</p>
      ) : (
        <div className="space-y-4">
          {pieces.map((piece) => (
            <div
              key={piece.id}
              className="rounded-3xl border border-brand-gold/10 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-brand-taupe">ID #{piece.id}</p>
                  <h3 className="mt-1 text-lg font-semibold text-brand-bronze">{piece.title}</h3>
                  <p className="mt-1 text-sm text-brand-taupe">{piece.tags.join(" · ") || "No tags"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onHideToggle(piece.id, !piece.is_hidden)}
                    className="rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-2 text-sm text-brand-bronze"
                  >
                    {piece.is_hidden ? "Unhide" : "Hide"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(piece.id)}
                    className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-cream-light p-4">
                  <p className="text-sm font-semibold text-brand-bronze">Media count</p>
                  <p className="mt-2 text-sm text-brand-taupe">{piece.media_urls.length} asset(s)</p>
                </div>
                <div className="rounded-2xl bg-cream-light p-4">
                  <p className="text-sm font-semibold text-brand-bronze">Visibility</p>
                  <p className="mt-2 text-sm text-brand-taupe">
                    {piece.is_hidden ? "Hidden from public site" : "Visible publicly"}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-brand-gold/10 bg-white p-4">
                <label className="block text-sm font-semibold text-brand-bronze">
                  Replace media
                </label>
                <p className="mt-1 text-sm text-brand-taupe">
                  Upload replacement images or a new video track for this artwork.
                </p>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(event) => onReplace(event, piece.id)}
                  className="mt-3 block w-full rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2 text-sm text-brand-bronze"
                />
                {replaceState.message && replaceState.success && (
                  <p className="mt-3 text-sm text-green-800">{replaceState.message}</p>
                )}
                {replaceState.message && !replaceState.success && (
                  <p className="mt-3 text-sm text-red-700">{replaceState.message}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
