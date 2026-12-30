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
    hover: z.string().optional(),
    photos: z
      .array(z.union([photoRef, z.array(photoRef).min(1)]))
      .min(1)
      .optional(),
  }),
});

const homeRef = z
  .string()
  .regex(/^[^/\s]+\/[^/\s]+$/, 'Write each photo as "gallery/photo".');

const home = defineCollection({
  loader: glob({ pattern: "home.yaml", base: "./src/content" }),
  schema: z.object({
    wall: z.array(homeRef).min(2),
  }),
});

export const collections = { galleries, home };
