import { getEntry } from "astro:content";
import { getGalleries } from "./content-source";
import type { Gallery, Photo } from "./types";

export interface HomePhoto {
  photo: Photo;
  gallery: Gallery;
  /** A fixed spot on the staircase; otherwise it is placed in order. */
  at?: { col: number; row: number };
}

async function readHome() {
  const entry = await getEntry("home", "home");
  if (!entry) throw new Error("Missing src/content/home.yaml.");
  const galleries = new Map((await getGalleries()).map((g) => [g.slug, g]));

  const find = (ref: string): HomePhoto => {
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
  };
  return { data: entry.data, find };
}

/** The large photos on the home page. */
export async function getWallPhotos(): Promise<HomePhoto[]> {
  const { data, find } = await readHome();
  return data.wall.map(find);
}

/** The small photos greyed out behind the galleries list. */
export async function getHomePhotos(): Promise<HomePhoto[]> {
  const { data, find } = await readHome();
  const spots = new Set<string>();
  return data.photos.map((item) => {
    if (typeof item === "string") return find(item);
    const at = { col: item.at[0], row: item.at[1] };
    const spot = `${at.col},${at.row}`;
    if (spots.has(spot))
      throw new Error(`home.yaml: two photos are placed at [${spot}].`);
    spots.add(spot);
    return { ...find(item.photo), at };
  });
}
