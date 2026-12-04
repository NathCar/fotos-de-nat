import type { Gallery, Photo } from "./types";

export const PREVIEW_COUNT = 3;

export function coverPhoto(gallery: Gallery): Photo {
  return gallery.photos[(gallery.cover ?? 1) - 1];
}

/** The photos shown beside the cover on hover: the gallery's `preview`, else the next ones. */
export function previewPhotos(gallery: Gallery): Photo[] {
  if (gallery.preview) return gallery.preview;
  const cover = coverPhoto(gallery);
  return gallery.photos.filter((p) => p !== cover).slice(0, PREVIEW_COUNT);
}
