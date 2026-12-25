// Lists papers by lab members (matched by ORCID in OpenAlex) that the site does not have yet, as Markdown.
// Prints nothing when there is nothing new. Optional: SINCE=2015-01-01, OPENALEX_API_KEY.
import { readFileSync } from 'node:fs';
import { newPapers, readMembers, readPapers } from './papers.mjs';

async function main() {
  const orcids = readMembers().filter((m) => m.orcid && !m.sample).map((m) => m.orcid);
  if (orcids.length === 0) return console.error('No member has an ORCID yet, so there is nothing to search for.');
  const since = process.env.SINCE || new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error('SINCE must look like 2015-01-01');

  const works = [];
  for (const orcid of orcids) {
    const query = new URLSearchParams({
      filter: `author.orcid:${orcid},from_publication_date:${since}`,
      sort: 'publication_date:desc',
      'per-page': '100',
    });
    const key = process.env.OPENALEX_API_KEY;
    const response = await fetch(`https://api.openalex.org/works?${query}`, {
      headers: key ? { Authorization: `Bearer ${key}` } : {},
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`OpenAlex answered with error ${response.status} for ORCID ${orcid}`);
    const body = await response.json();
    if (body.meta.count > body.results.length) console.error(`ORCID ${orcid}: only the newest ${body.results.length} of ${body.meta.count} papers were checked.`);
    works.push(...body.results);
  }

  const ignored = readFileSync('scripts/ignored-dois.txt', 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const found = newPapers(works, [...readPapers().map((p) => p.doi).filter(Boolean), ...ignored]);
  if (found.length === 0) return console.error('No new papers.');
  // Titles come from outside, so they are shown as code: no links, mentions or formatting.
  const line = (p) => `- \`${p.title.replaceAll('`', "'")}\` (${p.date}${p.preprint ? ', preprint' : ''})\n  DOI: \`${p.doi}\` · https://doi.org/${encodeURI(p.doi)}`;
  console.log(`${found.map(line).join('\n')}

**To add one:** open Actions → Add a paper → Run workflow and paste the DOI, or send the DOI to Claude Code.
**Not ours?** Add its DOI to \`scripts/ignored-dois.txt\` and it will not be listed again.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
