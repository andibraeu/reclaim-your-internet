import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
    // Für Termine, die noch nicht feststehen, z. B. "Anfang Mai"
    dateNote: z.string().optional(),
    location: z.string(),
    community: z.string().optional(),
    url: z.string().url().optional(),
    kind: z.enum(['community', 'stand', 'vortrag', 'konferenz', 'sonstiges']).default('community'),
    highlight: z.boolean().default(false),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    // gemeinsam: auf Community-Servern, zuhause: am eigenen Router oder Rechner
    scale: z.enum(['gemeinsam', 'zuhause']),
    community: z.string().optional(),
    url: z.string().url().optional(),
    order: z.number().default(100),
  }),
});

export const collections = { events, services };
