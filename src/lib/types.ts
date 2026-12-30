import type { TemplateName } from "../templates/names";

export interface Photo {
  publicId: string;
  name: string;
  version: number;
  width: number;
  height: number;
  alt: string;
}

export interface Gallery {
  slug: string;
  number: number;
  title: string;
  filmStock?: string;
  intro?: string;
  template: TemplateName;
  /** 1-based index of the photo to open on; random when unset. */
  cover?: number;
  /** Fills the screen behind the list of galleries when its name is hovered. */
  hover?: Photo;
  photos: Photo[];
  /** The same photos, grouped as listed; photos listed on their own are rows of one. */
  rows: Photo[][];
}
