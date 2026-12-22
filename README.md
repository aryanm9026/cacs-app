# Blitzschlag ’27

MNIT Jaipur’s Maze of Mystique festival preview uses Expo SDK 58, React Native 0.88 and Expo Router.

## Dummy data

The app runs with bundled sample data. No API URL, Firebase project, credentials or local server are required. The embedded MapsNIT page and links you open still use the network. Calendar actions in a development build can add sample events to the actual device calendar.

[The data service](src/services/api.js) keeps the mock operations together.

| Operation | Current behavior |
| --- | --- |
| `initialCatalog` and `getCatalog()` | Load sample events, schedules, categories, venues, announcements and FAQs. |
| `getStandings()` | Provide sample teams and a selected team for the ranking screen. |
| `registerForEvent(id)` | Check a sample event and save it to My Schedule on this phone. No reservation or payment occurs. |
| `getPass()` | Return a demonstration QR marked invalid for entry. Remove it from Profile. |

Edit the fixtures in [src/data](src/data) and increase the catalog revision in [api.js](src/services/api.js) after changing cached content. The three sample days are February 5–7, 2027. Times use epoch milliseconds and display in Jaipur time.

### When the backend is ready

The backend team will manage Firebase. Once the API contract is agreed, implement the HTTP calls in the service and adapt the responses to the app. The current method names describe UI needs and do not prescribe any routes. Update the fixture-based validation, cache revision policy and React Query refresh settings for live data. Keep demo registrations and QR codes separate from authenticated account data, and enable real registration and ticketing only after server confirmation.

## Run locally

Use Node 22.14+ on the 22.x line or Node 24.3+ on the 24.x line. From the folder containing `package.json`, install the locked dependencies with `npm ci`. The project uses npm's regular peer dependency checks.

### Quick preview in Expo Go

Use an Expo Go client that supports SDK 58. Run the following command and open its QR code in Expo Go.

```sh
npm run go -- --clear
```

This preview saves the catalog, bookmarks and preferences in SQLite. The bell and map panels use React Native modals with a Close button. Calendar integration and local reminders require the development build. The in-app announcement inbox still works. Expo Go and the installed app have separate storage.

### Full development build

After applying the dependency changes, rebuild the app once. On Android, use an Android SDK with an emulator or connected device.

```sh
npm run android
```

On Windows, [the CMake plugin](plugins/withWindowsCmake.js) selects Android SDK CMake 4.1.2 for long native build paths. Install that version and NDK 27.1.12297006 through Android Studio’s SDK Manager. If the NDK is nested, point `ndk.dir` in the local, ignored `android/local.properties` file at the folder containing its `source.properties`.

On macOS with Xcode, use `npm run ios`. Supply the team’s iOS bundle identifier before building for distribution. Run `npm start` to reconnect a development build to Metro. Rebuild the native client after changing native dependencies or config plugins.

Alternatively, use `npx eas-cli build -p android --profile development` with access to the configured EAS project. Install the resulting development client and connect it to `npm start`.

If an older client shows “App update needed”, rebuild it from this checkout. The app keeps the original MMKV database name, `blitzschlag-27`. Avoid uninstalling the app or clearing its data if you need your existing bookmarks. Clearing Metro alone cannot link a missing native module.

## Verify

```sh
npm ls --all
npx expo install --check
npx expo-doctor
npm test
npx expo export --platform all
```

The tests use Node’s experimental module mocks for native APIs. They cover Expo Go, missing native bindings, linked builds and malformed offline data. On a phone, cold-start the app, bookmark an event, reopen it and confirm that My Schedule retains the event. Check the bell and Map layers panel, then open an event from a notice. Verify calendar prompts, local reminder delivery, map directions, QR brightness restoration, sensor cleanup, keyboard behavior and sharing on devices. Bundle export does not exercise these capabilities. The offline demo makes no calls to a ticketing or standings backend. A crowd load test requires the production endpoints and device testing.

## Android preview APK

```sh
npx eas-cli login
npx eas-cli build -p android --profile preview
```

## Screens and data

- Home opens at `/`. Tabs are Championship, Events, Home, Map and Schedule. Long-press the wordmark for the clue. The bell opens the notifications sheet. Gallery, Past Events, CACS and Connect remain accessible from Profile at their original URLs.
- Replace the `null` entries in [src/data/artwork.js](src/data/artwork.js) with static asset references, for example `require("../../assets/images/panache.jpg")` once that file exists. Artwork is keyed by event ID and kept outside the persisted catalog. The previous gallery is separate and uses existing preview photos from `src/lib/festival.js`.
- [queries.js](src/services/queries.js) supplies the catalog from MMKV in an installed build and SQLite in Expo Go. Pull down on a category page to refresh it from the same dummy data. [useAppStore.js](src/store/useAppStore.js) saves preferences, bookmarks, demo registrations, the sample pass, calendar entries and read status on this device.
- [calendar.js](src/services/calendar.js) requests iOS write-only access or both Android calendar grants when invoked. Notification failures are tracked separately so the user can retry a reminder without duplicating an event.
- [maps.js](src/services/maps.js) adapts [MapsNIT](https://mapsnit.co.in/) search and directions controls to native WebView messages. The current site has no dedicated native bridge. Keep the adapter in sync with its markup. Layer filters only affect matching published pins. GPS is requested with the location control. The fallback directory uses [MapsNIT points](https://mapsnit.co.in/data/pois.geojson) including the VLTC front porch. Check meeting locations with organizers.
- All active festival data is local except the embedded map and user-opened links. Configure verified partners, sales and emergency contacts before releasing the festival guide.
