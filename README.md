# Blitzschlag ’27

MNIT Jaipur’s Maze of Mystique festival preview uses Expo SDK 58, React Native 0.88 and Expo Router. It runs on Android and iOS with a native development build. Expo Go lacks MMKV, Nitro Modules and True Sheet.

## Run locally

Use a supported Node 22 release (22.14 or newer), an Android SDK and an emulator or USB device.

```sh
npm ci
npm run android
```

On Windows, [the CMake plugin](plugins/withWindowsCmake.js) selects Android SDK CMake 4.1.2 for long native build paths. Install that version and NDK 27.1.12297006 through Android Studio’s SDK Manager. If the NDK is nested, point `ndk.dir` in the local, ignored `android/local.properties` file at the folder containing its `source.properties`.

On macOS with Xcode, use `npx expo run:ios`. Supply the team’s iOS bundle identifier before building for distribution. Run `npm start` to reconnect a development build to Metro. Rebuild the native client after changing native dependencies or config plugins.

## Verify

```sh
npm test
npx expo export --platform all
```

The tests use Node’s experimental module mocks for native APIs. Verify calendar prompts, local reminder delivery, map directions, QR brightness restoration, sensor cleanup, keyboard behavior and sharing on devices. Bundle export does not exercise these capabilities. The offline demo makes no calls to a ticketing or standings backend. A crowd load test requires the production endpoints and device testing.

## Android preview APK

```sh
npx eas-cli login
npx eas-cli build -p android --profile preview
```

## Screens and data

- Home opens at `/`. Tabs are Championship, Events, Home, Map and Schedule. Long-press the wordmark for the clue. The bell opens the native notifications sheet. Gallery, Past Events, CACS and Connect remain accessible from Profile at their original URLs.
- Replace the `null` entries in [src/data/artwork.js](src/data/artwork.js) with static asset references, for example `require("../../assets/images/panache.jpg")` once that file exists. Artwork is keyed by event ID and kept outside the persisted catalog. The previous gallery is separate and uses existing preview photos from `src/lib/festival.js`.
- Event times, announcements, FAQ answers, fees, team scores, registrations and pass previews are illustrative. Confirm all public content before release. Set verified coordinator numbers and `registrationUrl` in [events.js](src/data/events.js). A missing URL triggers an explicitly local demo confirmation. Pass sales are disabled. The sample QR is marked invalid for entry.
- Replace the fixture source in [festival.js](src/services/festival.js) and [championship.js](src/services/championship.js) to connect live data. Increase the bundled revision after changing cached fixtures. All event times use epoch milliseconds and display in Jaipur time. The sample dates are February 5–7, 2027.
- [queries.js](src/services/queries.js) supplies the catalog synchronously from MMKV on first use. Pull down on a category page to refresh it. [useAppStore.js](src/store/useAppStore.js) saves preferences, bookmarks, registrations, pass, calendar and read status on this device. Call `setPass(null)` to remove the cached pass. Connect account-specific storage and pass verification before issuing real tickets.
- [calendar.js](src/services/calendar.js) requests iOS write-only access or both Android calendar grants when invoked. Notification failures are tracked separately so the user can retry a reminder without duplicating an event.
- [maps.js](src/services/maps.js) adapts [MapsNIT](https://mapsnit.co.in/) search and directions controls to native WebView messages. The current site has no dedicated native bridge. Keep the adapter in sync with its markup. Layer filters only affect matching published pins. GPS is requested with the location control. The fallback directory uses [MapsNIT points](https://mapsnit.co.in/data/pois.geojson) including the VLTC front porch. Check meeting locations with organizers.
- All active festival data is local except the embedded map and user-opened links. Configure verified partners, sales and emergency contacts before releasing the festival guide.
