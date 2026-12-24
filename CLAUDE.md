# Nitro Fuel Lab website

Static site: Astro, published to https://nitro-fuel-lab.github.io by GitHub Actions on every push to `main`.

- `npm run build` type-checks, validates all content, builds and checks internal links. Run it before every commit. `npm test` covers `scripts/`.
- Content lives in `src/content`, one file per item. Rules for each type are in `src/content.config.ts`. A change there must also be made in `.pages.yml`, which holds the web forms.
- Enter each fact once. Papers, awards and partners show up in News, on member pages and on the home page by themselves (`src/lib/data.ts`).
- Authors and award recipients are matched to members by `name` or `aliases`.
- When someone leaves, set `left`. Do not delete the file.
- Images go in `src/assets/uploads`, at most 2000 px wide.
- Site text is in English. The people who run the site write in Vietnamese: answer in the language they use.
- The repository is public. No private phone numbers, unpublished results, or photos of people who have not agreed.
- Never invent lab facts. Placeholder entries carry `sample: true`; delete them as real ones arrive, and set `preview: false` in `src/content/site/site.yml` when none are left.
