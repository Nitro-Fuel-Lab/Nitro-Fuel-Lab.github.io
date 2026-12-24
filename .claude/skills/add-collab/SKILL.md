---
name: add-collab
description: Add a partner or joint project to the Collaborations page of the lab website.
---
1. Create `src/content/collaborations/<partner>.yml` with `name`, `country`, `description`, `date` (start), and when given `link` and `logo` (saved in `src/assets/uploads`, written as `../../assets/uploads/<file>`).
2. Ask for whatever is missing among name, country, description and date. Do not guess what the groups work on.
3. Run `npm run build`, then commit and open a pull request. It also appears in News by itself.
