import { getEntry } from "astro:content";
import { getGalleries } from "./content-source";
import type { Gallery, Photo } from "./types";

export interface HomePhoto {
  photo: Photo;
  gallery: Gallery;
  /** A fixed spot on the computer grid; otherwise the staircase places it. */
  at?: { col: number; row: number };
}

export async function getHomePhotos(): Promise<HomePhoto[]> {
  const entry = await getEntry("home", "home");
  if (!entry) throw new Error("Missing src/content/home.yaml.");
  const galleries = new Map((await getGalleries()).map((g) => [g.slug, g]));

  const spots = new Set<string>();
  return entry.data.photos.map((item) => {
    const ref = typeof item === "string" ? item : item.photo;
    const at =
      typeof item === "string"
        ? undefined
        : { col: item.at[0], row: item.at[1] };
    if (at) {
      const spot = `${at.col},${at.row}`;
      if (spots.has(spot))
        throw new Error(`home.yaml: two photos are placed at [${spot}].`);
      spots.add(spot);
    }
    const [slug, name] = ref.split("/");
    const gallery = galleries.get(slug);
    if (!gallery)
      throw new Error(`home.yaml: "${ref}": there is no gallery "${slug}".`);
    const photo = gallery.photos.find((p) => p.name === name);
    if (!photo)
      throw new Error(
        `home.yaml: "${ref}": "${name}" is not one of the photos in ${slug}.yaml.`,
      );
    return { photo, gallery, at };
  });
}
