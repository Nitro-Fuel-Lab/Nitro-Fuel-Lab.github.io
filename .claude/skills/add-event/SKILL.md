---
name: add-event
description: Add a news post or an event (seminar, conference, visit) to the lab website. Use when someone describes something that happened or will happen.
---
1. Create `src/content/news/<year>-<month>-<short-name>.md` with `title`, `kind` (`Event` or `News`), `date`, and when known `endDate`, `location`, `link`. The text goes below the front matter, in English.
2. Ask only for a missing title or date. Never invent speakers, places or times.
3. Pictures: resize to at most 2000 px wide, save in `src/assets/uploads`, and refer to them as `../../assets/uploads/<file>` in `image`, with `imageAlt`. For several photos make an album in `src/content/photos`.
4. Run `npm run build`, then commit and open a pull request. "Upcoming" and "Past event" are set by the date.
