---
name: add-event
description: Add a news post, an event (seminar, conference, visit) or a collaboration to the lab website. Use when someone describes something that happened or will happen, or names a new partner.
---
1. Create `src/content/news/<year>-<month>-<short-name>.md` with `title`, `kind` (`Event`, `News` or `Collaboration`), `date`, and when known `endDate`, `location`, `link`. The text goes below the front matter, in English.
   For a collaboration, `date` is its start, `location` the partner's country, and the text says what the groups do together.
2. Ask only for a missing title or date. Never invent partners, speakers, places or times.
3. Pictures: resize to at most 2000 px wide, save in `src/assets/uploads`, and refer to them as `../../assets/uploads/<file>` in `image`, with `imageAlt`. For several photos make an album in `src/content/photos`.
4. Run `npm run build`, then commit and open a pull request. "Upcoming" and "Past event" are set by the date.
