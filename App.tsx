/**
 * CodePush Demo App
 * Testing end-to-end OTA updates
 */

import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Button,
  Alert,
  Platform,
  NativeModules,
  useColorScheme,
} from 'react-native';
import CodePush from '@itspar/codepush-sdk';
import { SafeAreaView } from 'react-native-safe-area-context';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [syncMessage, setSyncMessage] = useState('');
  const [updateInfo, setUpdateInfo] = useState<any>(null);
  const [currentBundleId, setCurrentBundleId] = useState('Loading...');

  useEffect(() => {
    const init = async () => {
      try {
        // Get the native CodePush device ID and model name
        const config = await NativeModules.CodePush.getConfiguration();
        const deviceId: string = config?.clientUniqueId ?? 'unknown';
        const deviceName: string =
          (Platform.OS === 'ios'
            ? (Platform.constants as any)?.systemName   // e.g. "iPhone"
            : (Platform.constants as any)?.Model)       // e.g. "Pixel 7"
          ?? Platform.OS;

        CodePush.setDeviceInfo({ id: deviceId, deviceName });
      } catch {
        // Non-critical — device tracking still works via the SDK's own clientUniqueId
      }

      // Check for updates on app start
      loadCurrentBundleInfo();
      checkForUpdates();
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadCurrentBundleInfo = async () => {
    try {
      const metadata = await CodePush.getUpdateMetadata(
        CodePush.UpdateState.RUNNING,
      );

      if (metadata) {
        setCurrentBundleId(
          metadata.packageHash || metadata.label || 'CodePush update bundle',
        );
      } else {
        setCurrentBundleId('Embedded bundle');
      }
    } catch (error) {
      setCurrentBundleId('Unavailable');
      console.error('CodePush metadata error:', error);
    }
  };

  const checkForUpdates = async () => {
    try {
      setSyncMessage('Checking for updates..');
      const update = await CodePush.checkForUpdate();

      if (update) {
        setUpdateInfo(update);
        setSyncMessage(`Update available: ${update.label || 'New version'}`);
        Alert.alert(
          'Update Available',
          `A new update is available. Would you like to install it?`,
          [
            { text: 'Later', style: 'cancel' },
            { text: 'Install', onPress: () => syncUpdates() }
          ]
        );
      } else {
        // null means: no update available OR server requested rollback.
        // When rollback is triggered, the SDK calls clearUpdatesAndRestartApp()
        // before returning null, so the app will restart automatically.
        setSyncMessage('App is up to date!');
      }
    } catch (error: any) {
      setSyncMessage(`Error: ${error.message}`);
      console.error('CodePush check error:', error);
    }
  };

  const syncUpdates = () => {
    setSyncMessage('Syncing update...');
    
    CodePush.sync(
      {
        updateDialog: {
          title: 'Update Available',
          optionalUpdateMessage: 'An update is available. Would you like to install it?',
          optionalIgnoreButtonLabel: 'No',
          optionalInstallButtonLabel: 'Yes',
        },
        installMode: CodePush.InstallMode.IMMEDIATE,
      },
      (status) => {
        switch (status) {
          case CodePush.SyncStatus.CHECKING_FOR_UPDATE:
            setSyncMessage('Checking for update...');
            break;
          case CodePush.SyncStatus.DOWNLOADING_PACKAGE:
            setSyncMessage('Downloading update...');
            break;
          case CodePush.SyncStatus.INSTALLING_UPDATE:
            setSyncMessage('Installing update...');
            break;
          case CodePush.SyncStatus.UP_TO_DATE:
            setSyncMessage('App is up to date!');
            break;
          case CodePush.SyncStatus.UPDATE_INSTALLED:
            setSyncMessage('Update installed! Restarting...');
            break;
        }
      },
      ({ receivedBytes, totalBytes }) => {
        const progress = ((receivedBytes / totalBytes) * 100).toFixed(0);
        setSyncMessage(`Downloading: ${progress}%`);
      }
    );
  };

  const getMetadata = async () => {
    try {
      const metadata = await CodePush.getUpdateMetadata();
      if (metadata) {
        Alert.alert(
          'Current Update Metadata',
          JSON.stringify(metadata, null, 2)
        );
      } else {
        Alert.alert('No Update', 'Running the original bundle');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const backgroundStyle = {
    backgroundColor: isDarkMode ? '#000' : '#fff',
    flex: 1,
  };

  const textColor = isDarkMode ? '#fff' : '#000';

  return (
    <SafeAreaView style={backgroundStyle}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={backgroundStyle}>
        <View style={styles.container}>
          <Text style={[styles.title, { color: textColor }]}>
            CodePush Demo App
          </Text>
          
          <Text style={[styles.version, { color: textColor }]}>
            Version 1.0.0
          </Text>

          <View style={styles.bundleInfoContainer}>
            <Text style={[styles.bundleInfoLabel, { color: textColor }]}> 
              Current Bundle ID:
            </Text>
            <Text style={[styles.bundleInfoValue, { color: textColor }]}> 
              {currentBundleId}
            </Text>
          </View>

          <View style={styles.statusContainer}>
            <Text style={[styles.statusLabel, { color: textColor }]}>
              Status:
            </Text>
            <Text style={[styles.statusText, { color: textColor }]}>
              {syncMessage || 'Ready to check for updates'}
            </Text>
          </View>

          {updateInfo && (
            <View style={styles.updateInfoContainer}>
              <Text style={[styles.updateInfoTitle, { color: textColor }]}>
                Update Details:
              </Text>
              <Text style={[styles.updateInfoText, { color: textColor }]}>
                Label: {updateInfo.label || 'N/A'}
              </Text>
              <Text style={[styles.updateInfoText, { color: textColor }]}>
                Description: {updateInfo.description || 'No description'}
              </Text>
              <Text style={[styles.updateInfoText, { color: textColor }]}>
                Mandatory: {updateInfo.isMandatory ? 'Yes' : 'No'}
              </Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <Button
              title="Check for Updates"
              onPress={checkForUpdates}
              color="#007AFF"
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title="Sync Updates"
              onPress={syncUpdates}
              color="#34C759"
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title="Get Update Metadata"
              onPress={getMetadata}
              color="#FF9500"
            />
          </View>

          <View style={styles.deviceInfoCard}>
            <Text style={[styles.deviceInfoTitle, { color: textColor }]}>
              📊 Device Analytics
            </Text>
            <Text style={[styles.deviceInfoText, { color: textColor }]}>
              This device is automatically tracked in the admin panel after the
              first update check or status report.
            </Text>
            <Text style={[styles.deviceInfoText, { color: textColor }]}>
              To assign a custom ID or label, call{' '}
              <Text style={styles.codeText}>CodePush.setDeviceInfo()</Text>{' '}
              before the first sync (see the commented example in{' '}
              <Text style={styles.codeText}>App.tsx</Text>).
            </Text>
            <Text style={[styles.deviceInfoMeta, { color: textColor }]}>
              Platform: {Platform.OS === 'ios' ? 'iOS' : 'Android'}
            </Text>
          </View>

          <View style={styles.instructionsContainer}>
            <Text style={[styles.instructionsTitle, { color: textColor }]}>
              Testing Instructions:
            </Text>
            <Text style={[styles.instructionsText, { color: textColor }]}>
              1. Register this app with CodePush CLI
            </Text>
            <Text style={[styles.instructionsText, { color: textColor }]}>
              2. Release an update using the CLI
            </Text>
            <Text style={[styles.instructionsText, { color: textColor }]}>
              3. Click "Check for Updates" to see available updates
            </Text>
            <Text style={[styles.instructionsText, { color: textColor }]}>
              4. Click "Sync Updates" to download and install
            </Text>
            <Text style={[styles.instructionsText, { color: textColor }]}>
              5. View per-device history in the admin panel → Device Analytics
            </Text>
            <Text style={[styles.instructionsText, { color: textColor }]}>
              6. (Optional) Call CodePush.setDeviceInfo() to tag this device
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  version: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    opacity: 0.7,
  },
  bundleInfoContainer: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
  },
  bundleInfoLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  bundleInfoValue: {
    fontSize: 14,
  },
  statusContainer: {
    marginVertical: 20,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  statusText: {
    fontSize: 14,
  },
  updateInfoContainer: {
    marginVertical: 15,
    padding: 15,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
  },
  updateInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  updateInfoText: {
    fontSize: 14,
    marginBottom: 5,
  },
  buttonContainer: {
    marginVertical: 10,
  },
  instructionsContainer: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  instructionsText: {
    fontSize: 14,
    marginVertical: 3,
    paddingLeft: 10,
  },
  deviceInfoCard: {
    marginTop: 20,
    marginBottom: 10,
    padding: 15,
    backgroundColor: '#e0f2fe',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#164e63',
  },
  deviceInfoTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  deviceInfoText: {
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 20,
  },
  deviceInfoMeta: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    backgroundColor: '#bae6fd',
    color: '#0c4a6e',
  },
});

// Wrap the app with CodePush
export default CodePush({
  checkFrequency: CodePush.CheckFrequency.MANUAL,
})(App);
