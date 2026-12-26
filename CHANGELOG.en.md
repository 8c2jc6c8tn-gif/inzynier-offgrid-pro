# Changes in the app

The version number is in the `VERSION` file. Every change merged into the main branch raises the number and adds a section at the top of this list.
The number `A.B.C` works like this (Semantic Versioning, semver.org): **C** is bug fixes, wording and small things,
**B** is a new feature (0–9), **A** is a big novelty. The middle number ends at 9, so after `4.9.x` the next new feature raises **A** (`1.9.3` → `2.0.0`).
Fixes have no limit (`1.0.9` → `1.0.10`); raising a higher number resets the lower ones (`1.4.12` → `1.5.0`). After `4.0.0` the next new features give `4.1.0`, `4.2.0` …
Every point has the form "What changed. Impact: … When: …" and is added with `tools/wersja.py`.
Every change has three descriptions: Polish (`CHANGELOG.md`), English (this file) and Russian (`CHANGELOG.ru.md`), with the same numbers and the same number of points.

## 4.2.0 — 2026-12-26
- The app keeps a short technical history on the device and, after a real error, creates a technical report with no personal data; a plan for sending reports to a server is added too. Impact: The report stays on the device only and nothing is sent yet; screens and numbers in results do not change. When: right after the app update, when an error occurs.

## 4.1.1 — 2026-12-26
- Corrected the working rules of the app: checking compliance with the shared standard is now described with the real, variable rhythm instead of the old "once every 7 days". Impact: The documentation matches the rule we actually follow; numbers in results do not change. When: right after the update, affects documents only, not how the calculators work.

## 4.1.0 — 2026-12-26
- The "What's new" list is now in Polish, English and Russian, matching the app language. Impact: Everyone can read what changed in their own language. When: right after the app is updated.
- The version number now grows more calmly: after 4.0.0 new features give 4.1.0, 4.2.0 and so on, and the first number only grows after 4.9 or for a big novelty. Impact: The number shows the size of a change better and no longer jumps with every feature. When: right after the app is updated.

## 4.0.2 — 2026-12-26
- A missing note on the PN-EN 1997-1 standard (Eurocode 7), on which the rack sliding calculation is based, was added to the documentation. Impact: The app and calculation results are unchanged; the to-do list entry and the code comment now point to an existing file. When: no effect on app screens, the change concerns only the project documentation.

## 4.0.1 — 2026-12-26
- The project's to-do list was tidied up: finished entries moved to the archive, and only open matters and the latest changes stayed in the list. Impact: The app and calculation results are unchanged; the list loads faster when work on the project starts. When: no effect on app screens, the change concerns only the project documentation.

## 4.0.0 — 2026-12-26
- In Settings, in the "About the app" section, you can see the version number, and tapping "What's new" opens the list of changes, fixes and new features, newest first. Impact: You always know which version you are using and what changed since the last update. When: right after the app is updated.
- The app keeps the version number and the change list in one fixed order, the same as in the owner's other apps. Impact: Every future change gets its own number and a plain-language description, and the first number grows faster than before. When: right after the app is updated.

## 3.64.7 — 2026-12-26
- The app has calculators for designing off-grid installations: panels, energy storage, cables and protection, heating and safety. Impact: You can calculate and check your setup without hunting for formulas and tables. When: right after the app is updated.
- The "Your system in 10 minutes" wizard leads from your electricity use to a first-pass sizing of the whole setup. Impact: You get one page with a verdict: storage capacity, inverter, panels, fuse and cable. When: when you use the wizard from the menu.
- The app works in Polish, English and Russian, and once installed on a phone it works without internet. Impact: You can calculate in the field without signal, and your data and drafts are saved on your device. When: right after you install the app.
- Settings let you arrange the dashboard and change the look, language, currency and site details. Impact: The app looks and calculates the way you find convenient. When: you turn it on in Settings.
- On a phone the dashboard is shorter, and buttons and fields are 44 px, so they are easier to hit with a finger. Impact: Less scrolling on the dashboard and fewer mis-taps. When: right after the app is updated.
- The server tests now automatically check the accessibility of the screens (contrast, screen readers). Impact: New changes do not break readability or use for people with difficulties. When: with every new version, without any action from you.
