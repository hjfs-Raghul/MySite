# Setup checklist (things only the owner can do)

1. **Replace the repo contents** with this project (keep `CNAME`). The old `index.html` is preserved as `legacy/index.html`.
2. **GitHub Pages source:** Repo Settings > Pages > Build and deployment > Source = **GitHub Actions**. The existing custom domain `raghulkumar.in` and GoDaddy DNS stay as they are; `CNAME` is copied into every deployment. Do not touch DNS.
3. **Push to `main`.** The `Deploy site` workflow validates, builds and deploys. Check the Actions tab.
4. **Placeholders to replace** (search the repo for "placeholder"):
   - `assets/images/portrait.png` (your supplied portrait; same filename, or change `portrait` in `content/site.json`)
   - `assets/images/cover-placeholder.png`, `shot-placeholder-1.png`, `shot-placeholder-2.png`, `og-default.png`
   - YouTube and Instagram URLs, public email: `content/site.json` (empty = hidden)
5. **CMS sign-in:** see `docs/CMS.md`.
6. **Android projects** (Kappu Suppu, Uravuverse, KitchenMate): files exist in `content/projects/` as unpublished drafts with TODO text. Fill them in and switch Published on. The build refuses to publish a project that still says TODO.

## Hidden owner entry
Tap or click the homepage portrait **5 times quickly**. A dialog opens with a "Continue with GitHub" link to the CMS. Change the gesture in `src/js/admin.js`. This is only a door, not a lock: access is decided by GitHub.
