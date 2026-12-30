import { getEntry } from "astro:content";
import { getGalleries } from "./content-source";
import type { Gallery, Photo } from "./types";

export interface HomePhoto {
  photo: Photo;
  gallery: Gallery;
}

/** The large photos on the home page. */
export async function getWallPhotos(): Promise<HomePhoto[]> {
  const entry = await getEntry("home", "home");
  if (!entry) throw new Error("Missing src/content/home.yaml.");
  const galleries = new Map((await getGalleries()).map((g) => [g.slug, g]));

  const items = entry.data.wall.map((ref) => {
    const [slug, name] = ref.split("/");
    const gallery = galleries.get(slug);
    if (!gallery)
      throw new Error(`home.yaml: "${ref}": there is no gallery "${slug}".`);
    const photo = gallery.photos.find((p) => p.name === name);
    if (!photo)
      throw new Error(
        `home.yaml: "${ref}": "${name}" is not one of the photos in ${slug}.yaml.`,
      );
    return { photo, gallery };
  });

  for (const slug of galleries.keys())
    if (!items.some(({ gallery }) => gallery.slug === slug))
      console.warn(
        `home.yaml: no photo from "${slug}", so nothing on the site links to it.`,
      );
  return items;
}
