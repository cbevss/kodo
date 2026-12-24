# The Android app

The Android app is Kodo's own page (`src/`) inside one full-screen web view, with everything packed in the APK. It loads
nothing from the internet except cloud save and the update check.

| | |
|---|---|
| `android/java/.../MainActivity.java` | The app: serves the packed files, handles the back button, system bars, export and import |
| `android/host.js` | The page's side of it, the same `window.kodoHost` that `preload.js` gives the desktop app |
| `android/res/` | Icon and start screen. `npx electron scripts/android-icons.js` redraws the fox |
| `scripts/build-android.js` | Builds, signs and checks the APK |

## Build it

You need a JDK (17 or newer) and the Android SDK with `platforms;android-36` and `build-tools;36.0.0`. There is no Gradle.

```bash
export ANDROID_HOME=/path/to/android-sdk
export KODO_ANDROID_KEYSTORE=/path/to/kodo-release.p12
export KODO_ANDROID_KEY_PASSWORD=...
npm run dist:android          # dist/Kodo-<version>-android.apk
```

`node scripts/build-android.js --debug` builds a test copy that `chrome://inspect` can open. Never publish that one.

## The signing key

Android only installs an update signed with the same key as the copy already on the phone. **If the key is lost, nobody can
update: they would have to uninstall Kodo first, and lose any progress that is not in cloud save.** Keep a second copy
somewhere safe, and never put it in this repository.

- Releases read it from two GitHub Actions secrets: `ANDROID_KEYSTORE_BASE64` (the `.p12` file in base64) and
  `ANDROID_KEY_PASSWORD`. Secrets cannot be read back, so they are not a backup.
- `android/signing-cert.sha256` is the public fingerprint. The build stops if the APK was signed with any other key.
- A fork needs its own key, its own fingerprint in that file, and its own package name in `AndroidManifest.xml`.

## Two things never to change

The package name `com.kodofox.app`, and the address in `MainActivity.HOST`. The first makes it the same app to the phone, the
second is where the web view keeps the learner's progress.
