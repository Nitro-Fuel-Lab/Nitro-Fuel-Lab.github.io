import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The Pages CMS forms save an untouched field as '' or null. Treat both as "not given".
const dropBlank = (value: unknown) =>
  value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)
    ? Object.fromEntries(Object.entries(value).filter(([, v]) => v !== '' && v !== null))
    : value;

const entry = <T extends z.ZodRawShape>(shape: T) =>
  // `sample: true` puts a "Sample" label on the entry. Remove it from real content.
  z.preprocess(dropBlank, z.strictObject({ ...shape, sample: z.boolean().default(false) }));

const files = (folder: string, pattern = '*.yml') => glob({ base: `./src/content/${folder}`, pattern });

const year = z.coerce.number().int().min(1950).max(2100);

const site = defineCollection({
  loader: files('site'),
  schema: z.preprocess(
    dropBlank,
    z.strictObject({
      name: z.string(),
      tagline: z.string(),
      description: z.string(),
      contact: z.string().optional(),
      affiliation: z.string().optional(),
      address: z.string().optional(),
      email: z.email().optional(),
      preview: z.boolean().default(false),
    }),
  ),
});

const pages = defineCollection({
  loader: files('pages', '*.md'),
  schema: ({ image }) => entry({ title: z.string(), photo: image().optional(), photoAlt: z.string().optional() }),
});

const members = defineCollection({
  loader: files('members'),
  schema: ({ image }) =>
    entry({
      name: z.string(),
      role: z.enum(['Principal investigator', 'Researcher', 'PhD student', "Master's student", 'Undergraduate student', 'Staff']),
      title: z.string().optional(),
      aliases: z.array(z.string()).default([]),
      photo: image().optional(),
      bio: z.string().optional(),
      email: z.email().optional(),
      orcid: z.string().regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, 'ORCID must look like 0000-0002-1825-0097').optional(),
      website: z.url().optional(),
      joined: year.optional(),
      left: year.optional(),
      now: z.string().optional(),
      order: z.coerce.number().default(100),
    }),
});

const research = defineCollection({
  loader: files('research'),
  schema: ({ image }) =>
    entry({
      title: z.string(),
      summary: z.string(),
      details: z.string().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      order: z.coerce.number().default(100),
    }),
});

const publications = defineCollection({
  loader: files('publications'),
  schema: ({ image }) => entry({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    journal: z.string(),
    date: z.coerce.date(),
    volume: z.string().optional(),
    pages: z.string().optional(),
    doi: z.string().regex(/^10\.\d{4,9}\/\S+$/, 'DOI must start with 10. (leave out https://doi.org/)').optional(),
    link: z.url().optional(),
    topics: z.array(reference('research')).default([]),
    featured: z.boolean().default(false),
    // Work from another project. Listed at the end of Publications, not under our own research topics.
    collaborative: z.boolean().default(false),
    toc: image().optional(),
    tocAlt: z.string().optional(),
    tocCredit: z.string().optional(),
  }).refine((paper) => !paper.toc || (paper.tocAlt && paper.tocCredit), {
    message: 'A TOC graphic needs tocAlt (what it shows) and tocCredit (its licence, or the permission to use it)',
  }).refine((paper) => !paper.collaborative || (!paper.topics.length && !paper.featured), {
    message: 'A collaborative paper has no topics and is not featured: it is listed only under Collaborative work',
  }),
});

const awards = defineCollection({
  loader: files('awards'),
  schema: entry({
    title: z.string(),
    recipients: z.array(z.string()).default([]),
    organization: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    link: z.url().optional(),
  }),
});

const news = defineCollection({
  loader: files('news', '*.md'),
  schema: ({ image }) =>
    entry({
      title: z.string(),
      kind: z.enum(['News', 'Event', 'Collaboration']).default('News'),
      date: z.coerce.date(),
      endDate: z.coerce.date().optional(),
      location: z.string().optional(),
      link: z.url().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
    }),
});

const photos = defineCollection({
  loader: files('photos'),
  schema: ({ image }) =>
    entry({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string().optional(),
      images: z.array(image()).min(1),
      more: z.url().optional(),
    }),
});

export const collections = { site, pages, members, research, publications, awards, news, photos };
