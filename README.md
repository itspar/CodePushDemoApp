# CodePush Demo App

A React Native demo application for testing CodePush SDK end-to-end OTA (Over-The-Air) updates.

## Features

- ✅ CodePush SDK integration from https://github.com/itspar/codepush-sdk
- ✅ Manual update checking
- ✅ Automatic update syncing
- ✅ Update metadata display
- ✅ Download progress tracking
- ✅ User-friendly UI for testing

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Register App with CodePush CLI

First, make sure your CodePush server is running. Then register this app:

```bash
# Login to CodePush
code-push-itspar login

# Create a new app
code-push-itspar app add CodePushDemoApp-iOS ios react-native
code-push-itspar app add CodePushDemoApp-Android android react-native

# Get deployment keys
code-push-itspar deployment ls CodePushDemoApp-iOS -k
code-push-itspar deployment ls CodePushDemoApp-Android -k
```

### 3. Add Deployment Keys to Native Code

#### iOS Configuration

Edit `ios/CodePushDemoApp/AppDelegate.mm`:

```objc
#import <CodePush/CodePush.h>

// Add this method
- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [CodePush bundleURL];
#endif
}

// In didFinishLaunchingWithOptions, add:
[CodePush setDeploymentKey:@"YOUR_IOS_STAGING_KEY"];
[CodePush setServerURL:@"https://server.codepush.online"];
```

#### Android Configuration

Edit `android/app/src/main/java/com/codepushdemoapp/MainApplication.kt`:

```kotlin
import com.microsoft.codepush.react.CodePush

// In getJSBundleFile method:
override fun getJSBundleFile(): String? {
  return CodePush.getJSBundleFile()
}

// In onCreate:
CodePush.setDeploymentKey("YOUR_ANDROID_STAGING_KEY")
CodePush.setServerURL("https://server.codepush.online")
```

Edit `android/app/build.gradle` and add:

```gradle
apply from: "../../node_modules/@d11/codepush/android/codepush.gradle"
```

### 4. Run the App

#### iOS

```bash
cd ios && pod install && cd ..
npm run ios
```

#### Android

```bash
npm run android
```

## Testing the End-to-End Flow

### 1. Make a Change

Edit `App.tsx` and change the version:

```typescript
<Text style={[styles.version, { color: textColor }]}>
  Version 1.0.1  {/* Changed from 1.0.0 */}
</Text>
```

### 2. Release an Update

```bash
# For iOS
code-push-itspar release-react CodePushDemoApp-iOS ios --description "Version 1.0.1"

# For Android
code-push-itspar release-react CodePushDemoApp-Android android --description "Version 1.0.1"
```

### 3. Test in the App

1. Open the app
2. Click **"Check for Updates"**
3. Click **"Install"** when prompted
4. App restarts with new version!

## Troubleshooting

### Server Connection
```bash
# Check server is running
curl https://server.codepush.online/health
```

### View Logs
```bash
# iOS
npx react-native log-ios

# Android
npx react-native log-android
```

## Resources

- CodePush SDK: https://github.com/itspar/codepush-sdk
- CodePush CLI: https://github.com/itspar/codepush-cli

## License

MIT
