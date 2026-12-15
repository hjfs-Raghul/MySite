# raghulkumar.in

Personal website of Raghulkumar Arumugam. Static site, no framework, no runtime dependencies. Content lives in `content/`, a Node build script (`scripts/build.mjs`) generates plain HTML into `dist/`, and GitHub Actions deploys it to GitHub Pages.

## Quick start

```bash
node scripts/build.mjs          # public build -> dist/ (drafts excluded)
INCLUDE_DRAFTS=1 node scripts/build.mjs   # private preview -> dist-preview/ (drafts included, noindex)
node scripts/serve.mjs dist 8080          # serve locally
```

Requires Node 20+. Nothing to `npm install`.

## Layout

| Path | What |
|---|---|
| `content/` | All editable content (Markdown + JSON), one folder per type |
| `.pages.yml` | Pages CMS configuration |
| `scripts/` | Build, validation, templates (one file per section) |
| `src/css`, `src/js` | Styles (two themes) and modular browser JS |
| `assets/` | Images; CMS uploads go to `assets/uploads/` |
| `legacy/` | The previous "under construction" page, kept but not indexed |
| `docs/` | Setup, CMS, deployment and content guides |

Start with `docs/SETUP.md`.
