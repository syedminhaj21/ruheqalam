import { env } from "@/config/env";

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v"];

export function isVideoUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return VIDEO_EXTENSIONS.some((ext) => lower.includes(ext)) || lower.includes("/video/");
}

export function optimizeImageUrl(url: string, width = 1200): string {
  if (!url.includes("cloudinary.com")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

export function getCloudinaryVideoUrl(url: string): string {
  if (!url.includes("cloudinary.com")) {
    return url;
  }
  return url.replace("/upload/", "/upload/f_auto,q_auto/");
}

export function getCloudName(): string {
  return env.CLOUDINARY_CLOUD_NAME;
}

export type MediaSplit = {
  images: string[];
  video: string | null;
};

/** Expects up to 3 images + 1 video in media_urls */
export function splitMediaUrls(mediaUrls: string[]): MediaSplit {
  const images: string[] = [];
  let video: string | null = null;

  for (const url of mediaUrls) {
    if (isVideoUrl(url)) {
      if (!video) video = url;
    } else if (images.length < 3) {
      images.push(url);
    }
  }

  return { images, video };
}
