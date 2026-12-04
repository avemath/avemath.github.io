import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const projectTypes = ['research', 'engineering', 'client-site', 'software', 'nonprofit'] as const;

const month = z.string().regex(/^\d{4}(-\d{2})?$/, 'Use YYYY or YYYY-MM');

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Short name for cards and the command palette.
      short: z.string().optional(),
      // The longer description under the short name: on the case study, the /work/ cards and the bench detail.
      subtitle: z.string().max(90).optional(),
  // Show the project's /work/ bench drawing beside the title instead of its line art (Dec 3).
  heroBench: z.boolean().optional(),
      type: z.enum(projectTypes),
      tags: z.array(z.enum(projectTypes)).default([]),
      featured: z.boolean().default(false),
      // Lower numbers come first.
      order: z.number().default(100),
      // Among projects that start in the same month, lower numbers come first wherever projects
      // are sorted by date (the thread map, the bench).
      sameMonth: z.number().default(0),
      period: z.object({ start: month, end: month.optional() }),
      status: z.enum(['live', 'ongoing', 'complete', 'archived']),
      // A course project: the course's number, as "EE 7615". Course projects are grouped on /work/
      // under "In progress this semester" while they are ongoing.
      course: z.string().optional(),
      // When an ongoing project is due, shown beside its "In progress" label.
      due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').optional(),
      // Shown where the code link would go when the repo is private, as "Code private (course project)".
      codeNote: z.string().optional(),
      summary: z.string().max(200),
      // The social card's one line, cut from the summary (public/og/, scripts/render-assets.mjs).
      cardLine: z.string().max(70).optional(),
      // One line for bento tiles: what came of it.
      outcome: z.string().optional(),
      role: z.string(),
      team: z.string().optional(),
      stack: z.array(z.string()),
      links: z
        .object({
          live: z.url().optional(),
          repo: z.url().optional(),
          writeup: z.url().optional(),
        })
        .default({}),
      // Link text for the live site where it would otherwise be "Visit <host>", for a site whose
      // host doesn't say whose it is.
      linkLabel: z.string().optional(),
      cover: image().optional(),
      mobile: image().optional(),
      coverAlt: z.string().optional(),
      // A gallery item is a photo, or a short clip: an mp4 in public/media with a poster image,
      // a WebVTT captions file and a plain-language alt, never autoplayed. A clip with a WebM copy
      // and a text description plays like a clip in the text (Dec 4): muted and looping while on
      // screen, with its own Play and Pause button, and only the poster with reduced motion.
      gallery: z
        .array(
          z.union([
            z.object({ src: image(), alt: z.string(), caption: z.string().optional() }),
            z.object({
              video: z.string().startsWith('/media/'),
              poster: image(),
              captions: z.string().startsWith('/media/'),
              alt: z.string(),
              caption: z.string().optional(),
              loop: z.boolean().default(false),
              webm: z.string().startsWith('/media/').optional(),
              description: z.string().optional(),
            }),
          ]),
        )
        .optional(),
      metrics: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
      confidentiality: z.enum(['public', 'limited']).default('public'),
      client: z
        .object({
          name: z.string(),
          kind: z.string(),
          quote: z.string().optional(),
          permission: z.boolean().default(false),
        })
        .optional(),
      // Overrides for the <title> and meta description when the title or summary runs long.
      // Search results cut titles near 60 characters, and the site name suffix takes 17 of them.
      seoTitle: z.string().max(43).optional(),
      seoDescription: z.string().max(160).optional(),
      // Extra search terms for the command palette.
      keywords: z.array(z.string()).default([]),
      // The lines of the /work/ thread map this project belongs to (names in src/lib/bench.ts).
      threads: z.array(z.enum(['hardware', 'signals', 'family', 'web', 'land'])).default([]),
      // Which interactive demo to mount on the case study page, if any.
      demo: z.enum(['spectrum', 'weapon-logic', 'ofdm', 'signals']).optional(),
      draft: z.boolean().default(false),
    })
    .refine((p) => p.confidentiality === 'public' || (!p.gallery && !p.metrics && !p.links.repo), {
      message: 'Limited entries cannot carry a gallery, metrics or a repo link.',
    }),
});

export const collections = { projects };
