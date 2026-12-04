import type { Gallery } from "./types";

export const GALLERIES_URL = "/galleries";

export function galleryUrl(gallery: Pick<Gallery, "slug">): string {
  return `${GALLERIES_URL}/${gallery.slug}`;
}
