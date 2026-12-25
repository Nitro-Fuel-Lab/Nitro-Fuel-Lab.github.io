import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanDoi, cleanText, fromCrossref, newPapers, slug } from './papers.mjs';

test('DOIs are accepted in every usual form', () => {
  for (const form of ['10.1021/ACS.1c00001', 'https://doi.org/10.1021/acs.1c00001', ' doi:10.1021/acs.1c00001 ']) {
    assert.equal(cleanDoi(form), '10.1021/acs.1c00001');
  }
  assert.throws(() => cleanDoi('not a doi'), /not a DOI/);
});

test('chemical formulas stay readable and other markup goes', () => {
  assert.equal(cleanText('NH<sub>3</sub> from NO<sub>3</sub><sup>−</sup> on <i>Cu</i> &amp; Ni'), 'NH₃ from NO₃⁻ on Cu & Ni');
  assert.equal(cleanText('TiO<sub>x</sub>\n  films'), 'TiOx films');
  assert.equal(cleanText('HfN <sub>2</sub> layers'), 'HfN₂ layers');
  assert.equal(cleanText('a &lt; b'), 'a < b');
});

test('Vietnamese names make plain file names', () => assert.equal(slug('Đặng Thị Ánh: NH₃'), 'dang-thi-anh-nh3'));

const work = {
  DOI: '10.1000/ABC',
  title: ['A title'],
  author: [{ given: 'An', family: 'Nguyễn' }, { name: 'A Consortium' }],
  'container-title': ['J. Test'],
  published: { 'date-parts': [[2026, 3]] },
  volume: '12',
  'article-number': '345',
};

test('a Crossref record becomes a publication', () => {
  assert.deepEqual(fromCrossref(work, { featured: true }), {
    title: 'A title', authors: ['An Nguyễn', 'A Consortium'], journal: 'J. Test', date: '2026-03-01',
    volume: '12', pages: '345', doi: '10.1000/abc', topics: [], featured: true,
  });
  assert.throws(() => fromCrossref({ ...work, author: [] }), /no authors/);
});

test('a year without a month is completed from the DOI registration, only in the same year', () => {
  const yearOnly = { ...work, published: { 'date-parts': [[2026]] } };
  assert.equal(fromCrossref({ ...yearOnly, created: { 'date-parts': [[2026, 7, 4]] } }).date, '2026-07-04');
  assert.equal(fromCrossref({ ...yearOnly, created: { 'date-parts': [[2025, 12, 30]] } }).date, '2026-01-01');
});

test('known, repeated and DOI-less papers are not suggested', () => {
  const found = newPapers(
    [{ doi: 'https://doi.org/10.1000/ABC', title: 'Known' }, { doi: 'https://doi.org/10.1000/new', title: 'New', publication_date: '2026-01-02', type: 'preprint' },
     { doi: 'https://doi.org/10.1000/NEW', title: 'New again' }, { doi: null, title: 'No DOI' }, { doi: 'https://doi.org/10.1000/fix', title: 'Correction: Known' }],
    ['10.1000/abc'],
  );
  assert.deepEqual(found, [{ doi: '10.1000/new', title: 'New', date: '2026-01-02', preprint: true }]);
});
