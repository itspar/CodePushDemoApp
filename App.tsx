/**
 * ItSpar CodePush — Demo App
 * End-to-end showcase for self-hosted OTA updates.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  NativeModules,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import CodePush from '@itspar/codepush-sdk';
import { SafeAreaView } from 'react-native-safe-area-context';

import config from './codepush-config.json';
import { spacing, typography } from './src/theme';
import { useTheme } from './src/theme/useTheme';
import { Badge, Tone } from './src/components/Badge';
import { Button } from './src/components/Button';
import { Card } from './src/components/Card';
import { CodeBlock } from './src/components/CodeBlock';
import { FeatureTile } from './src/components/FeatureTile';
import { Hero } from './src/components/Hero';
import { InfoRow } from './src/components/InfoRow';
import { ProgressBar } from './src/components/ProgressBar';
import { SectionHeader } from './src/components/SectionHeader';
import { Step } from './src/components/Step';

const APP_VERSION = '1.0.0';
const DEPLOYMENT = 'Production';

type Status = 'idle' | 'checking' | 'available' | 'downloading' | 'installing' | 'uptodate' | 'error';

const STATUS_TONE: Record<Status, Tone> = {
  idle: 'neutral',
  checking: 'info',
  available: 'brand',
  downloading: 'info',
  installing: 'info',
  uptodate: 'success',
  error: 'danger',
};

const STATUS_LABEL: Record<Status, string> = {
  idle: 'Ready',
  checking: 'Checking',
  available: 'Update available',
  downloading: 'Downloading',
  installing: 'Installing',
  uptodate: 'Up to date',
  error: 'Error',
};

const FEATURES = [
  {
    icon: '⚡',
    title: 'Instant rollout',
    description: 'Ship JS and asset fixes in seconds — no store review queue.',
  },
  {
    icon: '🛡️',
    title: 'Safe rollback',
    description: 'Server-triggered rollback restores the last healthy bundle automatically.',
  },
  {
    icon: '🎯',
    title: 'Staged releases',
    description: 'Target Staging or Production per platform with independent deployment keys.',
  },
  {
    icon: '📊',
    title: 'Device analytics',
    description: 'Per-device install history and adoption rates in the ItSpar admin panel.',
  },
  {
    icon: '🗜️',
    title: 'Brotli diffs',
    description: 'Differential bundles keep OTA payloads small on metered networks.',
  },
  {
    icon: '🔐',
    title: 'Self-hosted',
    description: 'Your server, your keys, your data — no third-party dependency.',
  },
];

function App(): React.JSX.Element {
  const { colors, isDark } = useTheme();

  const [status, setStatus] = useState<Status>('idle');
  const [syncMessage, setSyncMessage] = useState('Ready to check for updates');
  const [progress, setProgress] = useState(0);
  const [updateInfo, setUpdateInfo] = useState<any>(null);
  const [bundleId, setBundleId] = useState('Loading…');
  const [bundleLabel, setBundleLabel] = useState('—');
  const [deviceId, setDeviceId] = useState('—');
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadCurrentBundleInfo = useCallback(async () => {
    try {
      const metadata = await CodePush.getUpdateMetadata(CodePush.UpdateState.RUNNING);

      if (metadata) {
        setBundleId(metadata.packageHash || metadata.label || 'CodePush update bundle');
        setBundleLabel(metadata.label || 'CodePush bundle');
      } else {
        setBundleId('Embedded bundle');
        setBundleLabel('Binary (no OTA applied)');
      }
    } catch (error) {
      setBundleId('Unavailable');
      setBundleLabel('Unavailable');
      console.error('CodePush metadata error:', error);
    }
  }, []);

  const syncUpdates = useCallback(() => {
    setBusy(true);
    setStatus('checking');
    setProgress(0);
    setSyncMessage('Starting sync…');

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
      status_ => {
        switch (status_) {
          case CodePush.SyncStatus.CHECKING_FOR_UPDATE:
            setStatus('checking');
            setSyncMessage('Checking for update…');
            break;
          case CodePush.SyncStatus.DOWNLOADING_PACKAGE:
            setStatus('downloading');
            setSyncMessage('Downloading update…');
            break;
          case CodePush.SyncStatus.INSTALLING_UPDATE:
            setStatus('installing');
            setSyncMessage('Installing update…');
            break;
          case CodePush.SyncStatus.UP_TO_DATE:
            setStatus('uptodate');
            setSyncMessage('You are running the latest release.');
            setBusy(false);
            break;
          case CodePush.SyncStatus.UPDATE_INSTALLED:
            setStatus('installing');
            setSyncMessage('Update installed — restarting…');
            break;
          case CodePush.SyncStatus.UNKNOWN_ERROR:
            setStatus('error');
            setSyncMessage('Sync failed. Check the server URL and deployment key.');
            setBusy(false);
            break;
        }
      },
      ({ receivedBytes, totalBytes }) => {
        const ratio = totalBytes > 0 ? receivedBytes / totalBytes : 0;
        setProgress(ratio);
        setStatus('downloading');
        setSyncMessage(`Downloading — ${(ratio * 100).toFixed(0)}%`);
      },
    );
  }, []);

  const checkForUpdates = useCallback(async () => {
    try {
      setBusy(true);
      setStatus('checking');
      setSyncMessage('Contacting the ItSpar CodePush server…');
      const update = await CodePush.checkForUpdate();

      if (update) {
        setUpdateInfo(update);
        setStatus('available');
        setSyncMessage(`Update available: ${update.label || 'new version'}`);
        Alert.alert(
          'Update available',
          'A new update is available. Would you like to install it now?',
          [
            { text: 'Later', style: 'cancel' },
            { text: 'Install', onPress: () => syncUpdates() },
          ],
        );
      } else {
        // null means: no update available OR server requested rollback.
        // When rollback is triggered, the SDK calls clearUpdatesAndRestartApp()
        // before returning null, so the app will restart automatically.
        setUpdateInfo(null);
        setStatus('uptodate');
        setSyncMessage('You are running the latest release.');
      }
    } catch (error: any) {
      setStatus('error');
      setSyncMessage(error.message);
      console.error('CodePush check error:', error);
    } finally {
      setBusy(false);
    }
  }, [syncUpdates]);

  const getMetadata = useCallback(async () => {
    try {
      const metadata = await CodePush.getUpdateMetadata();
      if (metadata) {
        Alert.alert('Current update metadata', JSON.stringify(metadata, null, 2));
      } else {
        Alert.alert('No update', 'This device is running the original embedded bundle.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCurrentBundleInfo();
    await checkForUpdates();
    setRefreshing(false);
  }, [checkForUpdates, loadCurrentBundleInfo]);

  useEffect(() => {
    const init = async () => {
      try {
        // Get the native CodePush device ID and model name
        const nativeConfig = await NativeModules.CodePush.getConfiguration();
        const id: string = nativeConfig?.clientUniqueId ?? 'unknown';
        const deviceName: string =
          (Platform.OS === 'ios'
            ? (Platform.constants as any)?.systemName // e.g. "iPhone"
            : (Platform.constants as any)?.Model) ?? // e.g. "Pixel 7"
          Platform.OS;

        setDeviceId(id);
        CodePush.setDeviceInfo({ id, deviceName });
      } catch {
        // Non-critical — device tracking still works via the SDK's own clientUniqueId
      }

      loadCurrentBundleInfo();
      checkForUpdates();
    };

    init();
  }, [checkForUpdates, loadCurrentBundleInfo]);

  const showProgress = status === 'downloading' || status === 'installing';

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }>
        <Hero
          version={APP_VERSION}
          channel={DEPLOYMENT}
          platform={Platform.OS === 'ios' ? 'iOS' : 'Android'}
        />

        {/* ── Live update status ─────────────────────────────── */}
        <Card>
          <View style={styles.statusHeader}>
            <Text style={[typography.overline, { color: colors.textFaint }]}>Update status</Text>
            <Badge label={STATUS_LABEL[status]} tone={STATUS_TONE[status]} dot />
          </View>

          <Text style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
            {syncMessage}
          </Text>

          {showProgress ? (
            <View style={{ marginTop: spacing.md }}>
              <ProgressBar progress={status === 'installing' ? 1 : progress} />
            </View>
          ) : null}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <InfoRow label="Running bundle" value={bundleLabel} />
          <InfoRow label="Package hash" value={bundleId} monospace />
          <InfoRow label="Deployment" value={DEPLOYMENT} />
          <InfoRow label="Server" value={config.serverUrl} last />
        </Card>

        {/* ── Actions ────────────────────────────────────────── */}
        <View style={styles.actions}>
          <Button
            label="Check for updates"
            icon="🔍"
            onPress={checkForUpdates}
            loading={busy && status === 'checking'}
          />
          <View style={styles.actionRow}>
            <Button
              label="Sync now"
              icon="⬇️"
              variant="secondary"
              onPress={syncUpdates}
              style={styles.actionHalf}
            />
            <Button
              label="Metadata"
              icon="📄"
              variant="ghost"
              onPress={getMetadata}
              style={styles.actionHalf}
            />
          </View>
        </View>

        {/* ── Pending update details ─────────────────────────── */}
        {updateInfo ? (
          <Card
            title="Pending update"
            subtitle="Fetched from the deployment channel"
            icon="🚀"
            accent={colors.accent}>
            <InfoRow label="Label" value={updateInfo.label || 'N/A'} />
            <InfoRow label="Description" value={updateInfo.description || 'No description'} />
            <InfoRow label="Mandatory" value={updateInfo.isMandatory ? 'Yes' : 'No'} />
            <InfoRow
              label="Size"
              value={
                updateInfo.packageSize
                  ? `${(updateInfo.packageSize / 1024).toFixed(1)} KB`
                  : 'Unknown'
              }
              last
            />
          </Card>
        ) : null}

        {/* ── What ItSpar CodePush is ────────────────────────── */}
        <SectionHeader title="About ItSpar CodePush" />
        <Card>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>ItSpar CodePush</Text> is a
            self-hosted over-the-air update platform for React Native. Push JavaScript bundles and
            assets straight to installed apps — bug fixes, copy changes and feature flags land in
            minutes instead of waiting on an App Store or Play Store review.
          </Text>
          <View style={{ height: spacing.md }} />
          <Text style={[typography.body, { color: colors.textMuted }]}>
            It is a drop-in replacement for the retired Microsoft CodePush service: the same SDK
            surface (<Mono>sync</Mono>, <Mono>checkForUpdate</Mono>, <Mono>getUpdateMetadata</Mono>)
            backed by your own server, your own deployment keys and your own analytics.
          </Text>
        </Card>

        <View style={styles.grid}>
          {FEATURES.map(f => (
            <FeatureTile key={f.title} {...f} />
          ))}
        </View>

        {/* ── Stack ──────────────────────────────────────────── */}
        <SectionHeader title="This app’s configuration" />
        <Card icon="⚙️" title="Runtime configuration" subtitle="Read from codepush-config.json">
          <InfoRow label="App name" value={config.appName} />
          <InfoRow label="SDK" value="@itspar/codepush-sdk" />
          <InfoRow label="React Native" value="0.83.1" />
          <InfoRow label="Check frequency" value="Manual" />
          <InfoRow label="Install mode" value="Immediate" />
          <InfoRow label="Device ID" value={deviceId} monospace last />
        </Card>

        {/* ── Try it ─────────────────────────────────────────── */}
        <SectionHeader title="Try an OTA update" hint="≈ 2 min" />
        <Card>
          <Step
            index={1}
            title="Edit the JavaScript"
            description="Change a string in App.tsx — for example the version constant at the top."
          />
          <Step
            index={2}
            title="Release to a deployment"
            description="Bundle and upload with the ItSpar CodePush CLI."
          />
          <Step
            index={3}
            title="Pull the update"
            description="Tap “Check for updates”, then install. The app restarts on the new bundle."
          />
          <Step
            index={4}
            title="Watch the rollout"
            description="Adoption and per-device history appear in the admin panel under Device Analytics."
            last
          />
          <View style={{ height: spacing.lg }} />
          <CodeBlock
            lines={[
              'code-push-itspar login',
              `code-push-itspar release-react ${config.appName} ios \\`,
              "    --deploymentName Staging --compression brotli",
              'code-push-itspar deployment history App1 Staging',
            ]}
          />
        </Card>

        {/* ── Analytics ──────────────────────────────────────── */}
        <Card
          title="Device analytics"
          subtitle="Tracked automatically"
          icon="📊"
          accent={colors.info}>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            This device registers with the admin panel after its first update check or status
            report. To attach a custom identifier or a human-readable label, call{' '}
            <Mono>CodePush.setDeviceInfo()</Mono> before the first sync — this app does that on
            startup in <Mono>App.tsx</Mono>.
          </Text>
        </Card>

        <Text style={[typography.caption, styles.footer, { color: colors.textFaint }]}>
          ItSpar CodePush Demo · v{APP_VERSION} · {Platform.OS === 'ios' ? 'iOS' : 'Android'}
          {'\n'}
          Pull down to refresh the update status.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Inline monospace token for prose. */
function Mono({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.mono, { color: colors.primary, backgroundColor: colors.primarySoft }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  actions: { gap: spacing.md, marginBottom: spacing.md },
  actionRow: { flexDirection: 'row', gap: spacing.md },
  actionHalf: { flex: 1 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  mono: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.xl,
    lineHeight: 18,
  },
});

// Wrap the app with CodePush
export default CodePush({
  checkFrequency: CodePush.CheckFrequency.MANUAL,
})(App);
