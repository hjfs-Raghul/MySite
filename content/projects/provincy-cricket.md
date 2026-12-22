---
title: Provincy Cricket
summary: A cricket scoring and tournament management mobile app with ball-by-ball live scoring, scorecards and statistics.
category: Mobile Apps
status: In development
featured: true
published: true
order: 4
date: ''
cover: /assets/images/projects/provincy-cricket.png
og: /assets/images/projects/provincy-cricket-og.png
coverAlt: Illustration of a cricket over scorecard beside a top-down view of a cricket field
screenshots:
  - /assets/images/shot-placeholder-1.png
  - /assets/images/shot-placeholder-2.png
tech:
  - Expo (React Native)
  - TypeScript
  - Firebase (Firestore, Auth, Storage)
  - React Navigation
  - React Query
  - Zustand
  - NativeWind
  - React Native Paper
  - Zod
repo: ''
demo: ''
problem: ''
audience: ''
features:
  - Authentication with phone OTP, email and Google sign-in
  - Team management with invites and roles
  - Match creation and ball-by-ball live scoring
  - Scorecards and statistics
  - In-app notifications with push token registration
  - A mock data mode that runs the whole app without Firebase credentials
journey: |-
  The app was built in six feature phases: authentication, team management, match creation and live scoring, scorecards and statistics, and in-app notifications.
challenges: |-
  Live scoring is driven by a pure domain function, ScoringEngine.replay(), that rebuilds match state from the sequence of balls. Scorecards and statistics use materialised Firestore counters.
lessons: ''
apkNote: 'In progress'
---
Provincy Cricket is a React Native app for scoring cricket matches and managing tournaments, built on Expo and Firebase.

The code follows Clean Architecture principles inside feature folders, with a manual dependency-injection container, the repository pattern and Result types throughout.
