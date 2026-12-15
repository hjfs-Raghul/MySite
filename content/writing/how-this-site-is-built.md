---
title: How this site is built
type: note
category: Site
tags:
  - meta
  - github-pages
date: 2026-12-15
summary: A short note on how this site goes from a CMS edit to a live page.
cover: ''
featured: true
published: true
---
This site is static. Content lives as files in the GitHub repository, and a small build script turns them into plain HTML pages.

When content is edited in the CMS, GitHub Actions validates it, builds the site and deploys it to GitHub Pages. If validation or the build fails, the previous version stays live.

Only content marked as published is included in the build. Everything else stays out of the generated pages.

```js
// The rule in one line
const visible = items.filter((item) => item.published === true);
```
