---
title: KitchenMate
summary: An offline kitchen helper that tracks groceries in batches, warns before they expire, and shows what you can cook with what you have.
category: Android Apps
status: In development
appCategory: LifestyleApplication
featured: true
published: true
order: 3
date: ''
cover: /assets/images/projects/kitchenmate.png
coverAlt: Illustration of grocery batches with expiry tags, a cooking pot and a shopping receipt
og: /assets/images/projects/kitchenmate-og.png
screenshots: ''
tech:
  - Kotlin
  - Jetpack Compose
  - Material 3
  - Room
  - DataStore
  - WorkManager
  - CameraX
  - ML Kit (on-device text recognition)
  - GitHub Actions
repo: ''
demo: ''
problem: ''
audience: Households and families who want to know what is in the kitchen, what is about to expire, and what to cook. Data stays on the phone, with no account or cloud.
features:
  - Pantry stock kept as batches, each with its own quantity, purchase date, expiry and price
  - Cooking uses the batch that expires first, skips expired stock unless you confirm, and never goes below zero
  - Daily expiry reminders and breakfast, lunch and dinner reminders at times you choose
  - Stock badges (Plenty, Sufficient, Limited, Out) learned from how you actually refill, with no thresholds to type
  - Recipes with favourites, and suggestions ranked by what is in your pantry, your family's tastes and what you cooked before
  - Start cooking from a recipe, with missing ingredients flagged in red and the option to use what is available
  - A receipt-style shopping list, and receipt scanning with a review step before anything is saved
  - Family profiles, optional PIN or fingerprint lock, backup and restore, and Light, Dark and Harvest themes
journey: |-
  The project started as a specification called Grocery Tracker and was named KitchenMate in the first request. After three build failures were fixed, the app went through repeated rounds of changes based on screenshots and bug reports from my phone: a redesigned home screen, learned stock levels, cooking history, a shopping list in receipt style, and stricter cooking rules. Some ideas were built and then removed after I tried them, including pack size and marking older purchases.
challenges: |-
  Stock is stored as batches, and totals are always calculated from them. Each cooking session records exactly which batch each ingredient came from, so editing or deleting a cooked meal can put stock back in the right batch. Quantities are whole numbers in thousandths of a unit, which avoids rounding errors.

  Matching what you have to what a recipe needs was another puzzle. "Chicken" and "Chickens" should match, but "Coconut" should not match "Coconut oil", so matching goes from exact names to learned aliases to partial words, with a guard on words like oil, powder and flour. When duplicates exist, stock is pooled while cooking, and a merge tool combines items.
lessons: |-
  Real screenshots from the phone found bugs that the unit tests could not, such as stock showing as 0 g when 500 g was in the pantry. Several features that sounded useful were removed once I used them, so short feedback loops mattered more than the original plan.
apkUrl: https://github.com/hjfs-Raghul/KitchenMate/actions/runs/48778046034/artifacts/16518978620
---
KitchenMate helps a household keep track of its kitchen without any account or internet. You add what you buy, and the app remembers when each purchase expires, how much is left, and what you usually run out of.

When you want to cook, pick a recipe. The app checks each ingredient against your pantry, takes stock from the batch that expires first, and records what was used. Anything you do not have shows up in red, and you can add it to the shopping list in one tap.

**Where it stands.** The app is built and tested on logic with 66 automated tests, and the latest changes are still being checked on a phone. It is shared as a debug build and is not yet on Google Play.
