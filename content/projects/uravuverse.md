---
title: Uravu Verse
summary: An offline family tree app that works out how any two relatives are related, and names the relationship in Tamil, Malayalam and English.
category: Android Apps
status: In development
appCategory: LifestyleApplication
featured: true
published: true
order: 2
date: ''
cover: /assets/images/projects/uravuverse.png
coverAlt: Illustration of a family tree drawn as paper stickers joined by lines, with a ring on a marriage line and three language chips
og: /assets/images/projects/uravuverse-og.png
screenshots: ''
tech:
  - Kotlin
  - Jetpack Compose (single Canvas)
  - Room
  - WorkManager
  - kotlinx-serialization
  - MVVM
  - GitHub Actions
repo: ''
demo: ''
problem: ''
audience: Families who want to keep their own tree on their own phone and see relationship names in Tamil, Malayalam or English. Everything stays on the device.
features:
  - An endless white canvas where each person is a paper sticker with a pencil-style drawing, with pan and zoom
  - A relationship finder that shows how any two people are related, with terms in Tamil, Malayalam and English
  - It never invents a term. If one does not exist it says so, and for older and younger relatives of unknown age it shows both possibilities
  - Families can replace any default term with their own word
  - Relations with no everyday word are built from the nearest known parts, and are clearly marked as built
  - Automatic layout by generation, and any person can be dragged to a place of your choice
  - Marriages, divorces, adoptive and step links, sibling order, and living or deceased status
  - Backup and restore as a ZIP file that includes photos, settings and your own terms
journey: |-
  The app began as a detailed brief called Infinite Family Tree and was later renamed Uravu Verse. The first full build covered the data model, relationship engine, canvas drawing, backup and an automatic build. Several rounds of fixes followed, using my own family data as a test: a layout bug that linked cousins to the wrong parents, sibling order controls, free dragging of people, composed terms for relations with no word, and a rewrite of how marriage lines are drawn after dragging.
challenges: |-
  The relationship engine turns a path through the tree into a short code (for example F for father, M for mother, with markers for elder, younger, adoptive and half) and looks that code up in a table of Tamil, Malayalam and English terms. When an exact term does not exist, it drops age markers, then bond markers, and finally joins the biggest parts that do have names.

  Drawing was a second challenge. The whole tree is painted on one canvas and only what is on screen is drawn. Marriage lines, the ring on the line and the start of the children's line all had to follow people as they are dragged.

  Another quirk was installing updates. Each build used a random debug key, so a new install could not replace the old one. A fixed key and a build number shown in Settings solved this.
lessons: |-
  Store only facts (people, parent links, marriages) and work out everything else each time. That kept siblings, half relatives and relationship names from ever going out of date. Also, always confirm which build is installed on the phone before judging whether a fix worked.
apkUrl: https://github.com/hjfs-Raghul/Uravu-Verse/actions/runs/44860299159/artifacts/14689677253
---
Uravu Verse keeps a family tree entirely on your phone and tells you how any two people in it are related. The name of the relationship appears in Tamil, Malayalam and English, for example what to call your mother's brother's son.

The tree is drawn on an endless white canvas. Each person is a paper sticker with a pencil-style drawing chosen from sixteen categories, such as baby, teen, adult or elder, male and female. Lines show parents, marriages and other links, and a legend explains each style.

The app does not guess. If there is no standard word for a relationship, it says that no term is set, and the family can add its own word in the Terminology screen. When the tree does not say who is older, it shows both possible answers.

**Where it stands.** The app is installed and used on a phone through a debug build, and it is not on Google Play. The Tamil and Malayalam joining endings used for built terms have not yet been checked by a native speaker.
