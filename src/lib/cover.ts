import type { Gallery, Photo } from "./types";

export function coverPhoto(gallery: Gallery): Photo {
  return gallery.photos[(gallery.cover ?? 1) - 1];
}
