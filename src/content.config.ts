import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({ pattern: "*.md", base: "./content" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    order: z.number(),
    category: z.string(),
    summary: z.string(),
    fields: z.number().int().positive(),
    pitfalls: z.number().int().positive(),
    level: z.string().min(1),
    updated: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
