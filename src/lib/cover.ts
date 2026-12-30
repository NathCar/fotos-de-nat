import type { Gallery, Photo } from "./types";

export function coverPhoto(gallery: Gallery): Photo {
  return gallery.photos[(gallery.cover ?? 1) - 1];
}

/** A photo that fills a wide screen well: the cover if it's landscape, else the first landscape. */
export function widePhoto(gallery: Gallery): Photo {
  const cover = coverPhoto(gallery);
  const isWide = (p: Photo) => p.width > p.height;
  return isWide(cover) ? cover : (gallery.photos.find(isWide) ?? cover);
}
