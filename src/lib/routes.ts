import type { Gallery } from "./types";

export function galleryUrl(gallery: Pick<Gallery, "slug">): string {
  return `/galleries/${gallery.slug}`;
}
