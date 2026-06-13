"use client";

import { useState } from "react";
import Image from "next/image";
import { splitMediaUrls, optimizeImageUrl, getCloudinaryVideoUrl } from "@/lib/cloudinary";

type ArtCarouselProps = {
  mediaUrls: string[];
  title: string;
};

const SLIDE_COUNT = 4;

export function ArtCarousel({ mediaUrls, title }: ArtCarouselProps) {
  const { images, video } = splitMediaUrls(mediaUrls);
  const slides: { type: "image" | "video"; url: string }[] = [
    ...images.slice(0, 3).map((url) => ({ type: "image" as const, url })),
    ...(video ? [{ type: "video" as const, url: video }] : []),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const active = slides[activeIndex];

  if (slides.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-card text-muted">
        No media
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-black/5">
        {active?.type === "video" ? (
          <video
            key={active.url}
            className="h-full w-full object-contain"
            controls
            playsInline
            preload="metadata"
            poster={images[0] ? optimizeImageUrl(images[0], 800) : undefined}
          >
            <source src={getCloudinaryVideoUrl(active.url)} />
          </video>
        ) : active ? (
          <Image
            src={optimizeImageUrl(active.url, 1400)}
            alt={`${title} — slide ${activeIndex + 1}`}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 70vw"
            priority={activeIndex === 0}
          />
        ) : null}
      </div>

      {slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {slides.map((slide, index) => (
            <button
              key={`${slide.type}-${slide.url}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                index === activeIndex ? "border-accent" : "border-transparent opacity-70"
              }`}
              aria-label={`View slide ${index + 1} of ${slides.length}`}
            >
              {slide.type === "video" ? (
                <span className="flex h-full w-full items-center justify-center bg-foreground/10 text-xs">
                  ▶
                </span>
              ) : (
                <Image
                  src={optimizeImageUrl(slide.url, 160)}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              )}
            </button>
          ))}
        </div>
      )}

      <p className="text-center text-xs text-muted">
        {activeIndex + 1} / {Math.min(slides.length, SLIDE_COUNT)}
      </p>
    </div>
  );
}
