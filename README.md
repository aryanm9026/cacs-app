# Blitzschlag — MNIT Jaipur fest app (Expo / React Native, Android)

Port of the web app (TanStack Start) to Expo SDK 58 + expo-router. All content is static (`src/lib/festival.js`).

## Run
```bash
npm install            # .npmrc sets legacy-peer-deps (skips optional react-dom peer)
cp .env.example .env   # optional: social links
npx expo start --android   # emulator or Expo Dev Client; needs Android Studio emulator / USB device
```
Reanimated 4 / worklets need a recent Expo Go for SDK 58, or a dev build: `npx expo run:android`.

## Build an APK
```bash
npm i -g eas-cli && eas login
eas init                                   # replace YOUR_EAS_PROJECT_ID in app.json
eas build -p android --profile preview     # installable .apk (eas.json)
# or locally: npx expo run:android --variant release
```

## Structure
`app/(tabs)` Home, Events (hidden tab, `?category=`), Gallery, Past Events, CACS, Connect · `app/events/[id]` · `app/notifications` · `app/profile` · `src/components` (fest, TabBar, Sparkles, NotFound) · `src/theme` (oklch→hex tokens).

Replace preview photos in `src/lib/festival.js` and set `preview: false`. Set `registrationUrl` per event to show the Register button.
