---
title: PocketCMS
summary: An Android app to edit and publish the content of a GitHub-hosted website from your phone.
category: Android Apps
status: In development
featured: true
order: ''
appCategory: ProductivityApplication
date: '2026-12-26'
cover: /assets/uploads/73456.png
coverAlt: 'A hand holding web pages beside three steps: write, review and publish'
og: /assets/uploads/73766.png
screenshots: []
tech:
- Kotlin
- Jetpack Compose
- Material 3
- Room
- DataStore
- Hilt
- Retrofit and OkHttp
- CommonMark
- GitHub Actions
repo: https://github.com/hjfs-Raghul/PocketCMS
demo: ''
apkUrl: https://github.com/hjfs-Raghul/PocketCMS/actions/runs/51922739851/artifacts/17902302127
apkNote: ''
problem: Updating a GitHub-hosted site from a phone means editing raw files, where one wrong character can break a page.
audience: People who run a static website on GitHub and want to update it from their phone.
features:
- Sign in with GitHub and manage several website repositories
- Forms built from the site's .pages.yml
- Visual, source and preview editing
- Local drafts that stay on the phone until you publish
- Image upload and selection
- Review changes, then publish in one commit
- Warns before overwriting changes made elsewhere
journey: "I built it in multiple stages, from project setup to GitHub sign-in, content editing, publishing and Pages CMS support. Testing each build on my phone led to a friendlier interface, a new logo and an image selector."
challenges: Editing a field must not damage the rest of the file, so only the changed text is replaced and the result is read again to verify it. Supporting any .pages.yml, not only my own, was the other big one.
lessons: Real use on a phone found problems that unit tests missed, such as image lists showing as plain text boxes.
published: true
---

PocketCMS puts your website's content in your hand. Connect a GitHub repository, edit pages and posts in simple forms, and publish when you are ready. There is no separate server, and nothing is published automatically.
