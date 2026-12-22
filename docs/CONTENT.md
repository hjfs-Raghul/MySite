# Content guide

- `content/site.json`: name, tagline, intro, social links (empty URL hides it), email, portrait.
- `content/career.json`: portfolio roadmap. Add a milestone to the list; order is oldest first. Fill `future` to add a final "Where I am heading" stop.
- `content/about.md`, `projects/`, `writing/`, `ui-notes/`: one Markdown file per item, `published: true` to go live.
- UI notes (`content/ui-notes/`): the HTML, CSS and JavaScript fields are both shown as code and run live in a sandboxed iframe. The demo is exactly that code, wrapped in a tiny reset.

## Not implemented (by design, architecture leaves room)
Global search, command palette, notifications, analytics, visitor accounts, viewed tracking, backend. Add a serverless function later behind a new `/api` origin; the front end already isolates external calls in `src/js/github.js`.

## Known limits
- The GitHub block lists only the four project repositories (matched by the keywords in `githubRepoMatch` in `content/site.json`) and a last-30-days heatmap from a community API (github-contributions-api.jogruber.de). If either fails the block shows a link instead. No data is invented.
- Syntax highlighting is a small build-time highlighter, approximate for edge cases.

## Writing board

Everything lives in `content/writing/`. Pick a **Category** (`type`); it sets the sticky-note colour:

| Category | Colour | Note shows | Has its own page |
|---|---|---|---|
| quote | green | Category, Title, Content (`body`), Author | No, popup only |
| blog | yellow | Category, Title, Description (`summary`), Author | Yes |
| note | blue | Category, Title, Content (`body`), Author | No, popup only |
| thought | pink | Category, Title, Description (`summary`), Author | Yes |
| idea | orange | Category, Title, Description (`summary`), Author | Yes |

- Long notes and quotes are read in the popup, so they never get a URL (no 404s).
- There is no separate ideas folder any more; old `/idea-vault/` links redirect to `/writing/`.

## Explore lessons

Each file in `content/ui-notes/` is one lesson. `order` sets the lesson number and `level` (Beginner, Intermediate, Advanced) groups it in the sidebar.
