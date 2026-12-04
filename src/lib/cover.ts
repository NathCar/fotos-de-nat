import type { Gallery, Photo } from "./types";

export const PREVIEW_COUNT = 3;

const isLandscape = (p: Photo) => p.width > p.height;

/** The photos shown on hover in the galleries index, all with the cover's orientation. */
export function previewPhotos(gallery: Gallery): Photo[] {
  const cover = coverPhoto(gallery);
  return gallery.photos
    .filter((p) => p !== cover && isLandscape(p) === isLandscape(cover))
    .slice(0, PREVIEW_COUNT);
}

/**
 * The gallery's chosen cover, unless it can't be previewed beside enough photos
 * of the same orientation; then the first photo that can.
 */
export function coverPhoto(gallery: Gallery): Photo {
  const { photos } = gallery;
  const chosen = photos[(gallery.cover ?? 1) - 1];
  const fits = (cover: Photo) =>
    photos.filter((p) => p !== cover && isLandscape(p) === isLandscape(cover))
      .length >= PREVIEW_COUNT;
  return fits(chosen) ? chosen : (photos.find(fits) ?? chosen);
}
