# JEE Study Mobile App

> 🌐 **Live website:** not deployed — run locally (see instructions below). Portfolio: [https://bits-beyond-ctrl.github.io/](https://bits-beyond-ctrl.github.io/)

A professional React Native + Expo JEE study app for Android, iOS and web, built by
**Ak / BITS-BEYOND-CTRL**.

## What is included

- Today command centre with readiness, daily goal, streak and focus topics
- Complete 54-unit JEE syllabus with search and weak/due/revised filters
- Per-topic checklists, confidence, revisions, PYQ counts and spaced due dates
- 60 formula flashcards with know/weak and weak-only revision
- Mock-test logging, target gap, subject analytics and mistake log
- 25/50/90-minute focus timer with session logging
- Achievements, goals, profile and appearance settings
- Light and dark themes
- On-device persistence with AsyncStorage
- Safe-area-aware mobile layout and accessible touch targets
- Strict TypeScript configuration
- No account, analytics, advertising or tracking

## Run locally

Install Node.js, then:

```bash
npm install
npm start
```

Scan the Expo QR code with Expo Go on Android or iOS, or press:

- `a` for Android emulator
- `i` for iOS simulator on macOS
- `w` for web

## Checks

```bash
npm run typecheck
npm test
```

## Project structure

```text
App.tsx
src/
  components/
  data/
  lib/
  screens/
  theme/
__tests__/
```

## Roadmap

- Complete 54-unit JEE syllabus
- Formula flashcards
- Mock-test analytics
- Study reminders
- Optional account and cloud sync
- Android and iOS store builds with EAS

## Privacy

Starter progress and theme preference are stored only on the device. The app
does not send study data to a server.

## Licence

MIT


## APEX standard
Part of Nilesh Bugalia's 9-project portfolio. Built in public, versioned, documented, and continuously upgraded.

## AI API key policy (BYOK)

This project contains **no API key of the owner** and makes no paid AI calls on the owner's account. All current AI/ML features run locally in the browser/device. If a future version adds a cloud AI provider, each user must enter **their own API key**, stored only on their own device/browser, never sent to or billed to the owner.
