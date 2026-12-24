import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

type Dated = { data: { date: Date } };
const newestFirst = (a: Dated, b: Dated) => b.data.date.valueOf() - a.data.date.valueOf();

export async function getSite() {
  const site = await getEntry('site', 'site');
  if (!site) throw new Error('src/content/site/site.yml is missing');
  return site.data;
}

export const getMembers = async () =>
  (await getCollection('members')).sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));

export const getTopics = async () => (await getCollection('research')).sort((a, b) => a.data.order - b.data.order);

export async function getPapers() {
  const papers = (await getCollection('publications')).sort(newestFirst);
  const topics = new Set((await getTopics()).map((t) => t.id));
  const seen = new Map<string, string>();
  for (const { id, data } of papers) {
    for (const t of data.topics) {
      if (!topics.has(t.id)) throw new Error(`publications/${id}: research topic "${t.id}" does not exist`);
    }
    const doi = data.doi?.toLowerCase();
    if (doi && seen.has(doi)) throw new Error(`publications/${id} and publications/${seen.get(doi)} have the same DOI ${doi}`);
    if (doi) seen.set(doi, id);
  }
  return papers;
}

export const getAwards = async () => (await getCollection('awards')).sort(newestFirst);
export const getNews = async () => (await getCollection('news')).sort(newestFirst);
export const getCollaborations = async () => (await getCollection('collaborations')).sort(newestFirst);
export const getAlbums = async () => (await getCollection('photos')).sort(newestFirst);

const plain = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Finds the lab member an author or recipient name belongs to, by name or by one of the member's aliases. */
export function findMember(name: string, members: CollectionEntry<'members'>[]) {
  const wanted = plain(name);
  return members.find((m) => [m.data.name, ...m.data.aliases].some((n) => plain(n) === wanted));
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatMonth = (date: Date) =>
  date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const isoDay = (date: Date) => date.toISOString().slice(0, 10);

export interface FeedItem {
  kind: string;
  title: string;
  href: string;
  date: Date;
  end?: Date;
  /** Journals often give only a month, so papers show no day. */
  monthOnly?: boolean;
  detail?: string;
  sample: boolean;
}

/** News, events, papers, awards and partners in one list, so each is entered only once. */
export async function getFeed(): Promise<FeedItem[]> {
  const [news, papers, awards, partners] = await Promise.all([getNews(), getPapers(), getAwards(), getCollaborations()]);
  const items: FeedItem[] = [
    ...news.map(({ id, data }) => ({
      kind: data.kind, title: data.title, href: `/news/${id}/`, date: data.date,
      end: data.kind === 'Event' ? (data.endDate ?? data.date) : undefined,
      detail: data.location, sample: data.sample,
    })),
    ...papers.map(({ id, data }) => ({
      kind: 'Paper', title: data.title, href: `/publications/#${id}`, date: data.date, monthOnly: true,
      detail: data.journal, sample: data.sample,
    })),
    ...awards.map(({ id, data }) => ({
      kind: 'Award', title: data.title, href: `/awards/#${id}`, date: data.date,
      detail: data.recipients.join(', ') || data.organization, sample: data.sample,
    })),
    ...partners.map(({ id, data }) => ({
      kind: 'Collaboration', title: data.name, href: `/collaborations/#${id}`, date: data.date,
      detail: data.country, sample: data.sample,
    })),
  ];
  return items.sort((a, b) => b.date.valueOf() - a.date.valueOf());
}
