import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ base: "./src/content", pattern: "*/*.{md,mdx}" }),
  schema: z.object({
    order: z.number().default(0),
    format: z.literal("html").optional(),
    title: z.string(),
    excerpt: z.string().optional(),
    date: z.coerce.date(),
    original_publication: z
      .object({ authors: z.string(), name: z.string(), url: z.url() })
      .optional(),
    description: z.string(),
    background_color: z.string().optional(),
    highlight_color: z.string().optional(),
    featured_image: z.string(),
    hero_image: z.string().optional(),
    hero_caption: z.string().optional(),
    hero_style: z
      .enum(["normal", "large", "full_bleed", "none"])
      .default("normal"),
    redirect_from: z.array(z.string()).default([]),
    link: z.string().optional(),
    cta: z.string().optional(),
    location: z
      .object({ url: z.string().optional(), name: z.string() })
      .optional(),
    role: z.string().optional(),
    start: z.union([z.number(), z.string()]).optional(),
    end: z.union([z.number(), z.string()]).optional(),
    cities: z.array(z.string()).optional(),
    time_period: z.string().optional(),
    start_date: z.coerce.date().optional(),
    end_date: z.coerce.date().optional(),
    imageRoot: z.string().optional(),
    table: z
      .enum(["websites", "museums", "workflows", "podcasts", "shuffle"])
      .optional(),
  }),
});
export const collections = { posts };
