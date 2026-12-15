# Deployment, monitoring and retries

Flow: commit to `main` > `Deploy site` workflow > validate + build > upload artifact > deploy to GitHub Pages.

- **Validation fails the build** (nothing is deployed, the last good site stays live) on: invalid JSON, missing required fields on published items, unknown category/status values, TODO text in published content, broken internal links or assets, missing title/description/canonical, any draft leaking into output.
- **Monitor:** repo > Actions tab. Turn on GitHub notification emails for failed workflows (Profile > Settings > Notifications > Actions).
- **Retry:** open the failed run > "Re-run failed jobs", or Actions > "Deploy site" > Run workflow.
- **Rollback:** revert the bad commit on `main`; the workflow redeploys the previous content.
- **Local check before pushing:** `node scripts/build.mjs`.
