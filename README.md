# SafeHer AI

A React Native app that scores a walking route for safety rather than only
drawing it, and turns a phone shake into an emergency SMS. Built for the
Virginia Tech campus, with the campus's safe spaces, blue-light phones and
crime zones as its seed data.

**Demo video:** [docs/safeher-demo.mp4](docs/safeher-demo.mp4) ·
**APK:** see [Releases](https://github.com/mayankgoel214/SafeHer/releases)

## The part worth reading: route scoring

`src/services/safety/safetyScoring.js` scores a route out of 100 from **ten
weighted factors** that sum to 1.0:

| Static (60%) | | Dynamic (40%) | |
| --- | --- | --- | --- |
| Street lighting | 0.20 | Time of day | 0.15 |
| Crime history | 0.15 | Crowd density | 0.10 |
| Safe-space proximity | 0.10 | Live incidents | 0.10 |
| Camera presence | 0.05 | Weather | 0.05 |
| Path width | 0.05 | | |
| Community reports | 0.05 | | |

That score is then multiplied by a time-of-day risk factor — 1.0 in daylight,
rising to **1.8x between 2am and 6am** — and adjusted against the user's risk
profile (Cautious / Moderate / Confident), which re-weights how much poor
lighting, empty streets and isolation each cost. Routes are then ranked against
each other, which is the actual point: a maps app tells you the fastest way, and
this one tells you which of three ways is least bad at 1am.

Thresholds: ≥70 safe (green), 40–69 moderate (amber), <40 avoid (red).

## Emergency SOS

Shake detection samples the accelerometer at 10Hz (`src/utils/accelerometer.js`)
and fires above a magnitude threshold. The SOS then **prefills an SMS** to every
saved emergency contact with live GPS coordinates and a Google Maps link.

Be precise about that verb: `expo-sms` cannot send a message silently — it opens
the device composer prefilled and the user presses send. An app that claimed to
send an SMS on its own, and did not, would be dangerous in exactly the situation
it exists for, so the code checks `result === 'sent'` and the UI reports failure
rather than assuming success.

## What is not live in this build

- **Google Maps needs a Maps API key.** Put one in `.env` as
  `GOOGLE_MAPS_API_KEY` and `app.config.js` injects it into the Android
  manifest at build time, so it never lands in a committed file. Without a key
  the map screens say so on screen instead of rendering — and note they must
  not mount at all in that case: `react-native-maps` throws
  `API key not found` from `MapsInitializer` while constructing the native
  view, which kills the process rather than degrading.
- **Restrict any key you use here.** A Maps key ships inside the APK and can
  always be extracted, so secrecy is not the protection — restrictions are.
  Lock it to Android apps (package `com.safeherai.app` plus your signing
  certificate's SHA-1) and to the Maps SDK for Android only. So restricted, an
  extracted copy is useless anywhere else.
- **The AI advisor needs an OpenAI key** and is offline without one; the chat
  says so plainly. Every other feature works with no key at all.
- Crime zones, safe spaces and lighting data are a **seeded snapshot** of VT
  campus in `src/data/`, not a live feed. Crowd density and weather are inputs
  the scoring model accepts, not sensors it reads.
- Community reports are stored **locally on the device**. There is no backend
  and no account system.

## Security note — two keys were leaked, one is dead

Until 2026-09-07 this repo hardcoded a live **OpenAI key** and a live **Google
Maps key** in `src/constants/Config.js`, under a comment explaining they were
hardcoded to bypass `.env` caching. They were committed in `1214c89` and public
from 2025-11-15.

- The OpenAI key is **dead** — `/v1/models` returns HTTP 401; OpenAI's scanner
  revokes keys it finds in public repos.
- The Google Maps key was **still live** when this was found and has been
  revoked separately.

Keys now come from `.env` only (see `.env.example`), and each feature announces
when its key is missing. **Git history was deliberately not rewritten:** these
were public for ten months, and rewriting would not un-expose them — it would
only make the record look cleaner than it is.

## Run it

```bash
npm install
cp .env.example .env     # add your own keys; the app runs without them
npx expo start
```

Build the Android APK locally (Android SDK + JDK 17+):

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# app/build/outputs/apk/release/app-release.apk
```

## Stack

React Native 0.81 · Expo SDK 54 · React Navigation 6 · expo-sensors ·
expo-location · expo-sms · react-native-maps · AsyncStorage · OpenAI (advisor)

Seven screens: Home, Map Navigation, Heatmap, Community Report, Emergency
Contacts, Safety Advisor, Profile Setup.
