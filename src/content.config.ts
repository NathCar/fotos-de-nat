import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { TEMPLATE_NAMES } from "./templates/names";

const photoRef = z.union([
  z.string(),
  z.object({
    id: z.string(),
    alt: z.string().optional(),
  }),
]);

const galleries = defineCollection({
  loader: glob({ pattern: "*.{yaml,yml}", base: "./src/content/galleries" }),
  schema: z.object({
    number: z.number().int().positive(),
    title: z.string(),
    filmStock: z.string().optional(),
    intro: z.string().optional(),
    template: z.enum(TEMPLATE_NAMES).default("strip"),
    folder: z.string().optional(),
    cover: z.string().optional(),
    preview: z.array(z.string()).max(3).optional(),
    photos: z.array(photoRef).min(1).optional(),
  }),
});

const homeRef = z
  .string()
  .regex(/^[^/\s]+\/[^/\s]+$/, 'Write each photo as "gallery/photo".');
const cell = z.tuple([
  z.number().int().min(1).max(12),
  z.number().int().min(1),
]);

const home = defineCollection({
  loader: glob({ pattern: "home.yaml", base: "./src/content" }),
  schema: z.object({
    wall: z.array(homeRef).min(2),
    photos: z
      .array(z.union([homeRef, z.object({ photo: homeRef, at: cell })]))
      .min(1),
  }),
});

export const collections = { galleries, home };
