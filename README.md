<div align="center">

# ItSpar CodePush — Demo App

**A React Native reference app for self-hosted over-the-air (OTA) updates.**

`@itspar/codepush-sdk` · React Native 0.83 · iOS + Android

</div>

---

## What is ItSpar CodePush?

ItSpar CodePush is a **self-hosted OTA update platform for React Native**. It ships JavaScript
bundles and assets directly to installed apps, so bug fixes, copy changes and feature flags reach
users in minutes instead of waiting on an App Store or Play Store review.

It is a drop-in replacement for the retired Microsoft CodePush service — the same SDK surface
(`sync`, `checkForUpdate`, `getUpdateMetadata`) backed by **your own server, your own deployment
keys and your own analytics**.

| | |
|---|---|
| ⚡ **Instant rollout** | Ship JS and asset fixes in seconds — no store review queue. |
| 🛡️ **Safe rollback** | Server-triggered rollback restores the last healthy bundle automatically. |
| 🎯 **Staged releases** | Independent Staging / Production deployment keys per platform. |
| 📊 **Device analytics** | Per-device install history and adoption rates in the admin panel. |
| 🗜️ **Brotli diffs** | Differential bundles keep OTA payloads small on metered networks. |
| 🔐 **Self-hosted** | Your server, your keys, your data — no third-party dependency. |

---

## What this demo shows

The home screen is a live dashboard for the OTA lifecycle:

- **Update status card** — current sync state, running bundle label, package hash, deployment
  channel and server URL.
- **Actions** — *Check for updates*, *Sync now* and *Metadata*, with an animated download
  progress bar.
- **Pending update details** — label, description, mandatory flag and payload size, shown as soon
  as the server reports an available release.
- **Product overview** — what ItSpar CodePush is and the capability grid above.
- **Runtime configuration** — app name, SDK, check frequency, install mode and the tracked
  device ID.
- **Guided walkthrough** — a four-step "try an OTA update" flow with the exact CLI commands.
- **Pull to refresh** — re-reads bundle metadata and re-checks the server.

The UI adapts to **light and dark mode** automatically.

---

## UI architecture

The interface is built from a small, dependency-free design system — no UI kit, no gradient
library, no icon package.

```
src/
├── theme/
│   ├── index.ts       # colour palettes (light/dark), spacing, radii, typography, elevation
│   └── useTheme.ts    # resolves the active scheme via useColorScheme()
└── components/
    ├── Hero.tsx           # brand header (gradient faked with soft blobs)
    ├── Card.tsx           # elevated surface with optional icon/title/subtitle/footer
    ├── Button.tsx         # primary / secondary / ghost, with loading + press states
    ├── Badge.tsx          # status pill (neutral, success, warning, danger, info, brand)
    ├── ProgressBar.tsx    # animated download progress
    ├── InfoRow.tsx        # label ↔ value row, optional monospace
    ├── FeatureTile.tsx    # capability grid tile
    ├── Step.tsx           # numbered timeline step
    ├── SectionHeader.tsx  # overline section divider
    └── CodeBlock.tsx      # horizontally scrollable terminal snippet
```

**Theming rule:** every colour comes from `src/theme` — never hard-code a hex value in a screen.
`getColors(scheme)` returns the full token set for the active appearance, and `elevation(scheme)`
returns shadows on light mode / hairline borders on dark mode.

---

## Setup

### 1. Install dependencies

```bash
npm install
cd ios && pod install && cd ..
```

### 2. Register the app with the CodePush CLI

```bash
code-push-itspar login

code-push-itspar app add CodePushDemoApp-iOS ios react-native
code-push-itspar app add CodePushDemoApp-Android android react-native

# Grab the deployment keys
code-push-itspar deployment ls CodePushDemoApp-iOS -k
code-push-itspar deployment ls CodePushDemoApp-Android -k
```

### 3. Configure keys

Put the keys in [`codepush-config.json`](codepush-config.json) — the home screen reads
`appName` and `serverUrl` straight from this file:

```json
{
  "appName": "App1",
  "serverUrl": "https://server.codepush.online",
  "deploymentKey": {
    "ios":     { "Production": "…", "Staging": "…" },
    "android": { "Production": "…", "Staging": "…" }
  }
}
```

#### iOS — `ios/CodePushDemoApp/AppDelegate.mm`

```objc
#import <CodePush/CodePush.h>

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [CodePush bundleURL];
#endif
}

// In didFinishLaunchingWithOptions:
[CodePush setDeploymentKey:@"YOUR_IOS_STAGING_KEY"];
[CodePush setServerURL:@"https://server.codepush.online"];
```

#### Android — `android/app/src/main/java/com/codepushdemoapp/MainApplication.kt`

```kotlin
override fun getJSBundleFile(): String? = CodePush.getJSBundleFile()

// In onCreate:
CodePush.setDeploymentKey("YOUR_ANDROID_STAGING_KEY")
CodePush.setServerURL("https://server.codepush.online")
```

And in `android/app/build.gradle`:

```gradle
apply from: "../../node_modules/@itspar/codepush-sdk/android/codepush.gradle"
```

### 4. Run

```bash
npm run ios       # or: npm run android
```

---

## Testing the end-to-end flow

1. **Edit the JavaScript** — change `APP_VERSION` at the top of [`App.tsx`](App.tsx).
2. **Release to a deployment:**

   ```bash
   npm run release:ios:staging       # or release:android:staging
   # equivalently:
   code-push-itspar release-react App1 ios \
       --deploymentName Staging --compression brotli -t 1.0.1
   ```

3. **Pull the update** — open the app, tap **Check for updates**, then **Install**. The app
   restarts on the new bundle and the *Running bundle* row shows the new label.
4. **Watch the rollout:**

   ```bash
   code-push-itspar deployment history App1 Staging
   ```

   Per-device history also appears in the admin panel under **Device Analytics**.

### Release scripts

| Script | Target |
|---|---|
| `npm run release:android` | Android · Production |
| `npm run release:android:staging` | Android · Staging |
| `npm run release:ios` | iOS · Production |
| `npm run release:ios:staging` | iOS · Staging |

---

## Device analytics

A device registers with the admin panel after its first update check or status report. To attach a
custom identifier or a human-readable label, call `setDeviceInfo()` **before the first sync** — this
app does so on startup:

```ts
const config = await NativeModules.CodePush.getConfiguration();
CodePush.setDeviceInfo({
  id: config?.clientUniqueId,
  deviceName: Platform.OS === 'ios'
    ? Platform.constants.systemName
    : Platform.constants.Model,
});
```

---

## Troubleshooting

```bash
# Is the server reachable?
curl https://server.codepush.online/health

# Logs
npx react-native log-ios
npx react-native log-android
```

| Symptom | Likely cause |
|---|---|
| *Sync failed* badge | Wrong `serverUrl` or deployment key for the current platform. |
| Always "Up to date" | Released to a different deployment, or the target binary version (`-t`) doesn't match the installed app. |
| Bundle label stays *Binary (no OTA applied)* | The native bundle URL isn't pointing at `CodePush.bundleURL` / `getJSBundleFile()`. |

---

## Resources

- CodePush SDK — https://github.com/itspar/codepush-sdk
- CodePush CLI — https://github.com/itspar/codepush-cli

## License

MIT
