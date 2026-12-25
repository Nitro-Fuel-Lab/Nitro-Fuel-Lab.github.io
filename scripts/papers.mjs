// Shared helpers for add-paper.mjs and find-papers.mjs.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parse } from 'yaml';

export const papersDir = 'src/content/publications';

const readAll = (dir) =>
  globSync('*.yml', { cwd: dir }).map((file) => ({ id: basename(file, '.yml'), ...parse(readFileSync(join(dir, file), 'utf8')) }));
export const readPapers = () => readAll(papersDir);
export const readMembers = () => readAll('src/content/members');
export const topicExists = (id) => /^[\w-]+$/.test(id) && existsSync(`src/content/research/${id}.yml`);

/** Accepts "10.1000/xyz", "doi:10.1000/xyz" or a doi.org link. DOIs are case-insensitive. */
export function cleanDoi(input) {
  const match = String(input).trim().match(/10\.\d{4,9}\/\S+$/);
  if (!match) throw new Error(`"${input}" is not a DOI. It should look like 10.1038/s41586-020-2649-2`);
  return decodeURIComponent(match[0]).toLowerCase();
}

const scripts = {
  sub: Object.fromEntries([...'0123456789+-='].map((c, i) => [c, [...'₀₁₂₃₄₅₆₇₈₉₊₋₌'][i]])),
  sup: Object.fromEntries([...'0123456789+-='].map((c, i) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼'][i]])),
};
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Journal titles arrive with HTML in them. Keeps NH<sub>3</sub> readable as NH₃ and drops other tags. */
export function cleanText(text) {
  return text
    .replace(/&(amp);(?=#?\w+;)/g, '&')
    .replace(/\s*<(sub|sup)>([^<]*)<\/\1>/gi, (_, tag, inner) => {
      const map = scripts[tag.toLowerCase()];
      const chars = [...inner.trim().replace(/[−–]/g, '-')];
      return chars.every((c) => map[c]) ? chars.map((c) => map[c]).join('') : inner;
    })
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&#(x?)([\da-f]+);/gi, (_, hex, code) => String.fromCodePoint(parseInt(code, hex ? 16 : 10)))
    .replace(/&(\w+);/g, (whole, name) => entities[name] ?? whole)
    .replace(/\s+/g, ' ')
    .trim();
}

export const slug = (text) =>
  text.normalize('NFKD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const pad = (n) => String(n).padStart(2, '0');

/** Turns a Crossref record into the fields of a publications file. */
export function fromCrossref(work, { topics = [], featured = false } = {}) {
  const title = cleanText(work.title?.[0] ?? '');
  const authors = (work.author ?? [])
    .map((a) => cleanText(a.name ?? [a.given, a.family].filter(Boolean).join(' ')))
    .filter(Boolean);
  const given = [work['published-online'], work['published-print'], work.published, work.issued].map((x) => x?.['date-parts']?.[0]).filter((p) => p?.[0]);
  // Some journals register only a year. The day the DOI was registered then says when in that year it came out.
  const registered = work.created?.['date-parts']?.[0];
  const [y, m = 1, d = 1] = given.find((p) => p.length > 1) ?? (registered && registered[0] === given[0]?.[0] ? registered : (given[0] ?? []));
  const journal = cleanText(work['container-title']?.[0] ?? work.institution?.[0]?.name ?? work.publisher ?? '');
  const missing = Object.entries({ title, authors: authors.length, journal, date: y }).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) throw new Error(`Crossref has no ${missing.join(', ')} for this DOI. Add the paper with the form instead.`);
  return {
    title,
    authors,
    journal,
    date: `${y}-${pad(m)}-${pad(d)}`,
    ...(work.volume && { volume: String(work.volume) }),
    ...((work.page ?? work['article-number']) && { pages: String(work.page ?? work['article-number']) }),
    doi: work.DOI.toLowerCase(),
    topics,
    featured,
  };
}

/** Papers from OpenAlex that the site does not list yet. */
export function newPapers(works, knownDois) {
  const seen = new Set([...knownDois].map((d) => d.toLowerCase()));
  return works.flatMap((work) => {
    if (!work.doi || ['erratum', 'peer-review'].includes(work.type) || /^(correction|author response)\b/i.test(work.title ?? '')) return [];
    const doi = cleanDoi(work.doi);
    if (seen.has(doi)) return [];
    seen.add(doi);
    return [{ doi, title: cleanText(work.title ?? 'Untitled'), date: work.publication_date, preprint: work.type === 'preprint' }];
  });
}
