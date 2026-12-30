import type { Gallery, Photo } from "./types";

export function coverPhoto(gallery: Gallery): Photo {
  return gallery.photos[(gallery.cover ?? 1) - 1];
}

/** The gallery's `hover` photo, else a landscape one: the cover if it is, or the first. */
export function hoverPhoto(gallery: Gallery): Photo {
  if (gallery.hover) return gallery.hover;
  const cover = coverPhoto(gallery);
  const isWide = (p: Photo) => p.width > p.height;
  return isWide(cover) ? cover : (gallery.photos.find(isWide) ?? cover);
}
