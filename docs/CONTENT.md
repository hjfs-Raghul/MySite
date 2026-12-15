# Content guide

- `content/site.json`: name, tagline, intro, social links (empty URL hides it), email, portrait.
- `content/career.json`: portfolio roadmap. Add a milestone to the list; order is oldest first. Fill `future` to add a final "Where I am heading" stop.
- `content/about.md`, `projects/`, `writing/`, `ideas/`, `lab/`, `resources/`, `snippets/`: one Markdown file per item, `published: true` to go live.
- Snippet output shown on the page is **precomputed**. Only JavaScript snippets marked `runnable: true` can be run, inside a sandboxed iframe. Verify precomputed output by actually running the code.

## Not implemented (by design, architecture leaves room)
Global search, command palette, notifications, analytics, visitor accounts, viewed tracking, backend. Add a serverless function later behind a new `/api` origin; the front end already isolates external calls in `src/js/github.js`.

## Known limits
- GitHub heatmap uses a community API (github-contributions-api.jogruber.de). If it is down the block shows a link instead. No data is invented.
- Events API covers only recent public activity and may lag.
- Syntax highlighting is a small build-time highlighter, approximate for edge cases.
