# CMS (Pages CMS) and the draft workflow

## What was verified
Pages CMS (pagescms.org) edits files in a GitHub repository using a `.pages.yml` file, supports collections, single files, rich text, image and file uploads (stored in the repo), and signs in with GitHub. Its docs describe sign-in via a GitHub App, but did not detail separate draft/preview/publish stages or pull-request flows. **This project therefore does not depend on any CMS draft feature.**

## How drafts work here
- Every content type has a **Published** switch. Off = draft. Anything not exactly `published: true` is excluded by the build.
- Public build excludes drafts from pages, sitemap, listings and related-post lists. The build then scans its own output and **fails** if a draft's URL or title appears anywhere.
- **Private preview:** Actions > "Private draft preview" > Run workflow. Download the `preview-with-drafts` artifact (kept 3 days, never deployed, `noindex`).
- **Publish:** switch Published on and save. The commit triggers the deploy. The previous version stays live until the new deployment succeeds.
- **Caveat:** drafts live in the repository, so anyone who can read the repo can read them. Keep the repo **private** if drafts must be secret. GitHub Pages from a private repo requires a paid GitHub plan; on a public repo, treat draft text as non-confidential.

## Access control
Only the account that has write access to the repo can commit. Keep `hjfs-Raghul` as the only collaborator. Pages CMS uses your GitHub permissions; the site itself holds no token.

## Setup
1. Go to https://app.pagescms.org/, sign in with GitHub as `hjfs-Raghul`, install the Pages CMS GitHub App on the `MySite` repository only.
2. Open the repository in the CMS. It reads `.pages.yml` from the root.
3. Confirm current sign-in options and plan limits in the Pages CMS docs before relying on them (verified Dec 2025 snapshot of the docs; features can change).
4. If you prefer self-hosting or a different CMS, the content format (Markdown + front matter, JSON) works with Decap, Sveltia or Tina as well.

## Images
Uploads go to `assets/uploads/`. Pages CMS does not resize images, so keep uploads under about 300 KB (export WebP or JPEG at 1600px wide).
