import { defineCollection, z } from "astro:content";

const caseStudies = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    when: z.string().optional(),
    repo: z.string().optional(),
    kind: z.enum(["client", "lab", "open-source"]).default("client"),
    /** Headline result shown in lists, e.g. "Secure Score 34 → 71". Only real, sourced numbers. */
    result: z.string().optional(),
  }),
});

const blog = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    date: z.string(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  "case-studies": caseStudies,
  blog,
};
