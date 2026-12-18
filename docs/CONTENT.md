# Content guide

- `content/site.json`: name, tagline, intro, social links (empty URL hides it), email, portrait.
- `content/career.json`: portfolio roadmap. Add a milestone to the list; order is oldest first. Fill `future` to add a final "Where I am heading" stop.
- `content/about.md`, `projects/`, `writing/`, `ideas/`, `ui-notes/`: one Markdown file per item, `published: true` to go live.
- UI notes (`content/ui-notes/`): the HTML, CSS and JavaScript fields are both shown as code and run live in a sandboxed iframe. The demo is exactly that code, wrapped in a tiny reset.

## Not implemented (by design, architecture leaves room)
Global search, command palette, notifications, analytics, visitor accounts, viewed tracking, backend. Add a serverless function later behind a new `/api` origin; the front end already isolates external calls in `src/js/github.js`.

## Known limits
- The GitHub block lists only the four project repositories (matched by the keywords in `githubRepoMatch` in `content/site.json`) and a last-30-days heatmap from a community API (github-contributions-api.jogruber.de). If either fails the block shows a link instead. No data is invented.
- Syntax highlighting is a small build-time highlighter, approximate for edge cases.

## Writing board, quotes and ideas

The Writing page is a board of coloured sticky notes. The colour is the category: article (yellow), note (blue), quick thought (pink), quote (green) and idea (lavender).

- Articles, notes, quick thoughts and quotes live in `content/writing/` (set `type`). For a quote, put the quote itself in `title`, the person in `author`, and leave `summary` empty.
- Ideas (the former Idea Vault) live in `content/ideas/` and appear on the same board. Their pages are at `/writing/ideas/<slug>/`. Old `/idea-vault/...` links redirect automatically.
- Clicking a note opens it in a dialog; "Open full page" goes to its own URL.

## Explore lessons

Each file in `content/ui-notes/` is one lesson. `order` sets the lesson number and `level` (Beginner, Intermediate, Advanced) groups it in the sidebar.
