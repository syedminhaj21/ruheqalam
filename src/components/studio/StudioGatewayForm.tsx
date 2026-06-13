"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createArtPiece, type StudioFormState } from "@/actions/studio";

const initialState: StudioFormState = { success: false, message: "" };

type QueuedFile = { file: File; kind: "image" | "video" };

export function StudioGatewayForm() {
  const [state, formAction, pending] = useActionState(createArtPiece, initialState);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const imageCount = queue.filter((q) => q.kind === "image").length;
  const videoCount = queue.filter((q) => q.kind === "video").length;

  const onDrop = useCallback((files: FileList | null) => {
    if (!files) return;
    setQueue((prev) => {
      const next = [...prev];
      let images = next.filter((q) => q.kind === "image").length;
      let videos = next.filter((q) => q.kind === "video").length;

      for (const file of Array.from(files)) {
        const isVideo = file.type.startsWith("video/");
        if (isVideo) {
          if (videos >= 1) continue;
          videos += 1;
          next.push({ file, kind: "video" });
        } else {
          if (images >= 3) continue;
          images += 1;
          next.push({ file, kind: "image" });
        }
      }
      return next;
    });
  }, []);

  const publish = () => {
    if (!formRef.current) return;
    const fd = new FormData(formRef.current);
    for (const item of queue) {
      if (item.kind === "image") fd.append("images", item.file);
      else fd.append("video", item.file);
    }
    formAction(fd);
  };

  useEffect(() => {
    if (state.success) {
      router.refresh();
      setQueue([]);
      formRef.current?.reset();
    }
  }, [router, state.success]);

  return (
    <form ref={formRef} className="grid gap-6 w-full max-w-full">
      <aside className="w-full rounded-2xl bg-oatmeal-muted p-8">
        <h2 className="text-lg font-semibold text-brand-bronze brand-serif">Metadata</h2>

        <label className="block text-sm text-brand-taupe">
          Title
          <input
            name="title"
            required
            className="mt-2 min-h-[64px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-4 py-3 text-brand-bronze text-lg font-semibold"
          />
        </label>

        <label className="block text-sm text-brand-taupe">
          Description
          <textarea
            name="description"
            rows={8}
            className="mt-2 w-full rounded-lg border border-brand-gold/30 bg-cream-light px-4 py-3 text-brand-bronze"
          />
        </label>

        <label className="block text-sm text-brand-taupe">
          Tags (comma-separated)
          <input
            name="tags"
            className="mt-2 min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2"
          />
        </label>

        <label className="block text-sm text-brand-taupe">
          Price (internal only)
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            className="mt-2 min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2"
          />
        </label>
      </aside>

      <section className="w-full max-w-full space-y-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onDrop(e.dataTransfer.files);
          }}
          className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-gold/60 bg-cream-light p-8 text-center"
        >
          <p className="font-medium text-brand-bronze">Drop media here</p>
          <p className="mt-2 text-sm text-brand-taupe">Up to 3 images + 1 video</p>
          <label className="mt-6 inline-flex min-h-[48px] cursor-pointer items-center rounded-lg bg-brand-gold px-6 py-3 text-sm font-medium text-white">
            Browse files
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              className="sr-only"
              onChange={(e) => {
                onDrop(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        <ul className="space-y-2 text-sm text-brand-taupe">
          {queue.map((item, index) => (
            <li
              key={`${item.file.name}-${index}`}
              className="flex items-center justify-between rounded-lg bg-oatmeal-muted px-3 py-2"
            >
              <span>
                {item.kind}: {item.file.name}
              </span>
              <button
                type="button"
                onClick={() => setQueue((q) => q.filter((_, i) => i !== index))}
                className="min-h-[48px] min-w-[48px] text-brand-bronze"
                aria-label="Remove file"
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <p className="text-xs text-brand-taupe">
          Queued: {imageCount}/3 images, {videoCount}/1 video
        </p>

        <button
          type="button"
          disabled={pending || queue.length === 0}
          onClick={publish}
          className="min-h-[48px] w-full rounded-lg bg-brand-gold px-6 py-3 text-sm font-medium text-white disabled:opacity-50 lg:w-auto"
        >
          {pending ? "Publishing…" : "Publish artwork"}
        </button>

        {/* Notification banner */}
        {state.message ? (
          <div
            role="status"
            className={`mt-4 w-full rounded-lg px-4 py-3 ${state.success ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}
          >
            {state.message}
          </div>
        ) : null}
      </section>
    </form>
  );
}
