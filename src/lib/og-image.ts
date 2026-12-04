import type { Gallery } from "./types";
import { photoUrl } from "./cloudinary";
import { coverPhoto } from "./cover";

export function ogImage(gallery: Gallery | undefined): string | undefined {
  const photo = gallery && coverPhoto(gallery);
  return photo && photoUrl(photo, 1200);
}
