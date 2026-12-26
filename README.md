# Blitzschlag ’27

MNIT Jaipur’s Maze of Mystique festival guide uses Expo SDK 58, React Native 0.88 and Expo Router.

## Release data

The app loads an offline catalog through [the festival service](src/services/api.js). Browsing and bookmarking work as a guest. Account actions, MapsNIT and external links use the network.

- The bundled events, venues, rules and February 5–7, 2027 schedule still need organizer verification. Times use epoch milliseconds and display in Jaipur time. While `confirmed` is false, the guide marks the schedule and new calendar entries as tentative and hides live indicators, fees and prizes.
- Edit [the catalog data](src/data), verify the content, set `confirmed` to true only once approved, and increment the catalog revision when changing bundled data. The revision refreshes previous installs.
- My Schedule is a local bookmark list. Older local registrations become removable bookmarks. Old demonstration passes are discarded. Registration and pass information link to the festival website. The app does not issue tickets or process payments.
- Championship shows a podium without scores until `getStandings()` returns published results. The ranking tests use a separate fixture. Sharing requires a selected team.
- Verify external links, helpdesk contacts, venue descriptions and gallery photos before distribution. Confirm Apple signing access for `com.blitzschlag.mnit` before building for iOS.

## Blitz accounts

Open Profile from the top left of the home screen. Sign in or create an account with email. Enter the six-digit code within ten minutes. If you leave verification, sign in with the same credentials to request another code. Forgot password sends a reset link that opens outside the app.

[The auth client](src/services/auth.js) uses the live Blitz API. Signup, resend and password reset can send real email. Run `npm test` for mocked requests. Use a designated test inbox for live checks.

[The session store](src/store/useAuth.js) checks the saved session when Profile opens. It keeps the token pair in Expo SecureStore and the profile in memory. A profile 401 triggers one renewal and one retry. Sign out deletes the tokens on this device. Bookmarks and preferences stay local and are shared across accounts on the same installation.

Rebuild older native clients for SecureStore. If you already have a generated Android project, apply the updated Expo config with `npx expo prebuild --platform android --no-install` before building. Guest access remains available in older clients.

### Google sign-in

Profile → Sign in and Create account share the native Google button. The first successful sign-in can create a Blitz account. [The Google integration](src/services/google.js) sends the Google ID token to `POST /auth/google` in the `credential` field. The app then uses the Blitz session for profile requests and renewal. Expo Go and builds without the native library keep email sign-in.

#### App configuration

[app.json](app.json) contains the public web and iOS client IDs under `extra.googleSignIn`, the iOS bundle ID and the reversed iOS client ID in the [Google plugin](https://react-native-nitro-google-sign-in.github.io/docs/setup/expo/). Android identifies the installed app by its package and signing certificate. Its OAuth client ID is for console reference. No additional variables are required in [eas.json](eas.json). Keep OAuth downloads, private keys and client secrets outside the project.

#### Google Cloud

In [Google Auth Platform](https://console.cloud.google.com/auth/clients?project=psychic-fin-500717-n8), select `psychic-fin-500717-n8`. Check Branding and the support email. Choose an audience that includes festival attendees. The app requests basic Google sign-in only. See [Google’s testing rules](https://support.google.com/cloud/answer/15549945?hl=en) if adding scopes later.

| Client | Configuration to check |
| --- | --- |
| Web | `122367509413-e4f4rv1frm1a27ja4jtmn119bkgqt400.apps.googleusercontent.com` is the expected token audience on the Blitz server. |
| Android development | `122367509413-uq7lms4npr6mcs442l8ap8ddr636f5bj.apps.googleusercontent.com` should pair `com.blitzschlag.mnit` with the SHA-1 of the installed EAS development APK. |
| iOS | `122367509413-d3nbq7n3i1463d68rd148fv57rhm3qhd.apps.googleusercontent.com` should use bundle ID `com.blitzschlag.mnit`. |

#### Android certificates

Keep the development registration. Check the actual APK after a build. In PowerShell, replace the example APK path with the downloaded file and run [apksigner](https://developer.android.com/tools/apksigner).

```powershell
$apk = "C:\path\to\development.apk"
$tools = Join-Path $env:ANDROID_HOME "build-tools\36.0.0"
& "$tools\aapt.exe" dump badging $apk | Select-String "^package:"
& "$tools\apksigner.bat" verify --print-certs $apk | Select-String "SHA-1"
```

Reuse an Android registration for every APK signed by the same key with the same package. Add another Android client in this project for each distinct signing SHA-1, including local debug or internal preview builds when needed. Before Play testing or release, open Play Console → App integrity → App signing. Register the **app signing key certificate** SHA-1 for Play installs. The upload key can differ. See [Google’s signing guide](https://developers.google.com/android/guides/client-auth).

#### Firebase and the Blitz server

The mobile app uses the Blitz API directly. The downloaded OAuth JSON and plist are separate from Firebase SDK configuration files. This setup needs no Firebase SDK files in the app. Ask the backend owner to confirm the web client ID above is accepted by [Google ID token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). If the server exchanges Google credentials through [Firebase Authentication](https://firebase.google.com/docs/auth/web/google-signin), enable Google under Authentication → Sign-in method in the same project and set the support email. If the server verifies Google directly and issues custom Firebase tokens, confirm that flow with the backend owner before changing providers.

#### Build and test

Install a new development build. Restarting Metro alone cannot add the native Google module.

```sh
npx eas-cli build --profile development --platform android
npm start
```

For iOS, register the test device and configure Apple signing before running `npx eas-cli build --profile development --platform ios`. Review [App Store guideline 4.8](https://developer.apple.com/app-store/review/guidelines/#login-services) before release. Unless an exception applies, plan an equivalent privacy-preserving login option such as Sign in with Apple.

Test cancellation, account selection, the Blitz ID on Profile, app restart and sign-out with a test account. If the picker fails, check the installed APK’s package and SHA-1 and update Google Play services. If Blitz returns `INVALID_GOOGLE_TOKEN`, check the server’s expected audience. Never paste tokens in logs or issue reports.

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

On macOS with Xcode, use `npm run ios`. Confirm Apple signing access for the configured iOS bundle ID. Run `npm start` to reconnect a development build to Metro. Rebuild the native client after changing native dependencies or config plugins.

Alternatively, use `npx eas-cli build -p android --profile development` with access to the configured EAS project. Install the resulting development client and connect it to `npm start`.

If an older client shows “Can’t open saved events”, rebuild it from this checkout. The app keeps the original MMKV database name, `blitzschlag-27`. Avoid uninstalling the app or clearing its data if you need your existing bookmarks. Clearing Metro alone cannot link a missing native module.

## Verify

```sh
npm ls --all
npx expo install --check
npx expo-doctor
npm test
npx expo export --platform all
```

The tests use Node’s experimental module mocks for native APIs. They cover Expo Go, missing native bindings, linked builds and malformed offline data. On a phone, cold-start the app, bookmark an event, reopen it and confirm that My Schedule retains the event. Check the bell and Map layers panel, then open an event from a notice. Verify calendar prompts, local reminder delivery, map directions, QR brightness restoration, sensor cleanup, keyboard behavior and sharing on devices. Bundle export does not exercise these capabilities. The offline guide makes no calls to a ticketing or standings backend. A crowd load test requires the production endpoints and device testing.

## Android preview APK

```sh
npx eas-cli login
npx eas-cli build -p android --profile preview
```

## Screens and data

- Home opens at `/`. Tabs are Champions, Events, Home, Map and Schedule. Long-press the wordmark for the clue. The bell opens the notifications sheet. Gallery, Past Events, CACS and Connect remain accessible from Profile at their original URLs.
- Replace the `null` entries in [src/data/artwork.js](src/data/artwork.js) with static asset references, for example `require("../../assets/images/panache.jpg")` once that file exists. Artwork is keyed by event ID and kept outside the persisted catalog. The previous gallery is separate and uses existing preview photos from `src/lib/festival.js`.
- [queries.js](src/services/queries.js) supplies the catalog from MMKV in an installed build and SQLite in Expo Go. Pull down on a category page to refresh it from the bundled catalog. [useAppStore.js](src/store/useAppStore.js) saves preferences, bookmarks, calendar entries and read status on this device.
- [calendar.js](src/services/calendar.js) requests iOS write-only access or both Android calendar grants when invoked. Notification failures are tracked separately so the user can retry a reminder without duplicating an event.
- [maps.js](src/services/maps.js) adapts [MapsNIT](https://mapsnit.co.in/) search and directions controls to native WebView messages. The current site has no dedicated native bridge. Keep the adapter in sync with its markup. Layer filters only affect matching published pins. GPS is requested with the location control. The fallback directory uses [MapsNIT points](https://mapsnit.co.in/data/pois.geojson) including the VLTC front porch. Check meeting locations with organizers.
- Use the production EAS profile for store builds. Test tab switching, back navigation and modal dismissal with normal motion and with Reduce Motion enabled.
