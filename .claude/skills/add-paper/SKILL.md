---
name: add-paper
description: Add one or more papers to the lab website from their DOIs. Use when someone gives a DOI or says a paper was published.
---
1. For each DOI run `npm run add-paper -- <doi>`. Add `--featured` if asked to highlight it, and `--topics <id>,<id>` with file names from `src/content/research` when the topic is clear from the title. If it is not clear, leave topics empty and say so. A paper from a partner's project gets `collaborative: true` and no topics: it is then listed under Collaborative work at the end of Publications. Ask if you do not know which it is.
2. If the network blocks api.crossref.org, do not type the details from memory. Ask the person to use Actions → Add a paper, or to allow that host.
3. Compare the authors with `src/content/members`. If a member is spelled differently on the paper, add that spelling to the member's `aliases`, so the name is bold and linked. Ask when it could be another person.
4. TOC graphic: only if the article page shows a Creative Commons licence, or the person sends the file and says they may use it. RSC lets authors reuse their own figures without asking: write `tocCredit` as `Reproduced from DOI <doi> with permission from the Royal Society of Chemistry`. Elsevier also lets authors reuse their own figures: credit the journal, volume, pages and Elsevier. Save it as `src/assets/uploads/toc-<doi suffix>.png` and fill in `toc`, `tocAlt` and `tocCredit`. Do not crop or alter it: licences with ND forbid that. If the site asks for a human check, ask the person for the file.
5. Run `npm run build`, then commit and open a pull request. The paper also appears in News by itself: do not write a news post for it.
