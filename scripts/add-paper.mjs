// Adds a paper from its DOI: npm run add-paper -- 10.1038/xxxx [--topics topic-one,topic-two] [--featured]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { stringify } from 'yaml';
import { cleanDoi, fromCrossref, papersDir, readPapers, slug, topicExists } from './papers.mjs';

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { topics: { type: 'string', default: '' }, featured: { type: 'boolean', default: false } },
  });
  if (positionals.length !== 1) throw new Error('Give one DOI, for example: npm run add-paper -- 10.1038/s41586-020-2649-2');
  const doi = cleanDoi(positionals[0]);
  const topics = values.topics.split(',').map((t) => t.trim()).filter(Boolean);
  const unknown = topics.filter((t) => !topicExists(t));
  if (unknown.length) throw new Error(`No such research topic: ${unknown.join(', ')}. Use the file names in src/content/research.`);
  const existing = readPapers().find((p) => p.doi?.toLowerCase() === doi);
  if (existing) throw new Error(`This paper is already on the site: ${papersDir}/${existing.id}.yml`);

  const lookUp = () => fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, { signal: AbortSignal.timeout(30_000) });
  let response = await lookUp();
  for (let tries = 1; tries < 3 && (response.status === 429 || response.status >= 500); tries++) {
    await sleep(tries * 5000);
    response = await lookUp();
  }
  if (response.status === 404) throw new Error(`Crossref does not know the DOI ${doi}. Check it for typing mistakes.`);
  if (!response.ok) throw new Error(`Crossref answered with error ${response.status}. Try again later.`);
  const paper = fromCrossref((await response.json()).message, { topics, featured: values.featured });

  const base = `${paper.date.slice(0, 4)}-${slug(paper.title).split('-').slice(0, 7).join('-')}`;
  let file = join(papersDir, `${base}.yml`);
  for (let n = 2; existsSync(file); n++) file = join(papersDir, `${base}-${n}.yml`);
  mkdirSync(papersDir, { recursive: true });
  writeFileSync(file, stringify(paper, { lineWidth: 0 }));
  console.log(`Added ${file}\n  ${paper.title}\n  ${paper.authors.join(', ')}\n  ${paper.journal}, ${paper.date}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
