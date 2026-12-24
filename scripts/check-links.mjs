// Fails the build when a page links to a page, section or file that does not exist.
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const pages = new Map(globSync('**/*.html', { cwd: dist }).map((f) => [f, readFileSync(join(dist, f), 'utf8')]));
const problems = [];
for (const [file, html] of pages) {
  for (const [, link] of html.matchAll(/\s(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = link.split('#');
    let target = path ? decodeURI(path).slice(1) : file;
    if (target === '' || target.endsWith('/')) target += 'index.html';
    if (!existsSync(join(dist, target)) || !statSync(join(dist, target)).isFile()) problems.push(`${file}: ${link} does not exist`);
    else if (hash && pages.has(target) && !pages.get(target).includes(`id="${decodeURIComponent(hash)}"`)) problems.push(`${file}: ${link} has no such section`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Links checked on ${pages.size} pages.`);
