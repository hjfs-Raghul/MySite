---
title: Kappu Suppu
summary: A two-player pencil-and-paper style shooting game for one phone, where a page number from a book decides whose character moves.
category: Android Apps
status: In development
appCategory: GameApplication
featured: true
published: true
order: 1
date: 2026-11-07
cover: /assets/images/projects/kappu-suppu.png
coverAlt: Illustration of a notebook grid with pencil-drawn stick figures at different stages, one holding a gun, and a red bullet line
og: /assets/images/projects/kappu-suppu-og.png
screenshots: ''
tech:
  - Kotlin
  - Jetpack Compose (Canvas)
  - MVVM
  - StateFlow
  - Navigation Compose
  - GitHub Actions
repo: https://github.com/hjfs-Raghul/Kappu-Suppu
demo: ''
problem: ''
audience: Two people sharing one phone and taking turns. The game works fully offline, with no account and no internet permission.
features:
  - Two players, Kappu and Suppu, each with five characters drawn on a 6 by 2 notebook grid
  - Characters start as blank cells and are drawn stroke by stroke, with a pencil animation, as the game goes on
  - Turns are decided by the last digit of an even page number, from a real book or from a built-in 200-page book simulator
  - Tap an opponent to shoot, with aim, flight and impact animations and a gunshot sound
  - A hit on a gun destroys it and sends that character back a stage, so guns have to be rebuilt
  - Hand-drawn look and synthesized sound effects for page flips, pencil scratches and tension
journey: |-
  The first complete build was delivered on 7 November 2026, with the game rules, drawing system, screens, audio, tests and an automatic build. After testing it on a phone, I asked for eight changes: a clearer turn indicator, guns that face the opponent, tap-to-target shooting on the same screen, and a better firing animation. The second version was confirmed working.
challenges: |-
  Keeping the rules impossible to break was the main design problem. A character's stage (empty, circle, face, body, gun, loaded) decides everything, so a state such as a bullet without a gun can never exist. A turn-number token ignores accidental double taps during a shot. The game rules live in plain Kotlin with 113 unit tests, and a deliberate test that broke two rules made 13 of the earlier 96 tests fail, which showed the tests really catch mistakes.

  The pencil sound also kept playing when the board was off screen, so audio now plays only while the board is visible and actively drawing.
lessons: |-
  Keeping the rules separate from the Android screens made them quick to test without a device. Real phone testing still found things the original brief had not thought of, such as how clearly a turn is shown and how shots should look.
apkNote: 'Test APK soon'
---
Kappu Suppu is an Android game for two people sharing one phone. Each player controls five characters on a notebook-style grid. Everything is drawn with pencil strokes, as if on paper.

**How a turn works.** Open a book to any even page. The last digit of the page number (0, 2, 4, 6 or 8) picks which of your five characters acts. The first time a character is picked, a circle is drawn. Then a face, a body, a gun and finally a bullet. Once a character is loaded, picking it again lets you shoot an opponent by tapping them. A shot that hits a gun breaks it and sends the character back to the body stage, so the gun has to be built again.

You can use a real book, or the built-in simulator that opens a random even page of a 200-page book.

**Where it stands.** Version 1 is built and has been tested on a real phone. It is not on the Play Store yet, and extra features are planned for a second version.
