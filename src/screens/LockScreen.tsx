import * as LocalAuthentication from 'expo-local-authentication';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, AppState, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '../components/Button';
import Logo from '../components/Logo';
import MoleculeDrawing from '../components/MoleculeDrawing';
import { findInCatalog } from '../data/catalog';
import { colors, fonts } from '../theme';

const heme = findInCatalog('HEM');

/** Leaving the prompt is a choice, not a failed attempt. */
const CANCELLED = ['user_cancel', 'system_cancel', 'app_cancel'];

type Props = { onUnlock: () => void };

export default function LockScreen({ onUnlock }: Props) {
  /** Whether the phone has a fingerprint, face or passcode set up. Null while checking. */
  const [secured, setSecured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const level = await LocalAuthentication.getEnrolledLevelAsync();
        setSecured(level !== LocalAuthentication.SecurityLevel.NONE);
      } catch {
        // Stay locked when the check itself fails; the prompt reports the real problem.
        setSecured(true);
      }
      SplashScreen.hide();
    };
    check();

    // The user may have set up a screen lock in the settings meanwhile.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, []);

  const authenticate = async () => {
    setBusy(true);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Swifty Protein',
      });
      if (result.success) onUnlock();
      else if (!CANCELLED.includes(result.error)) {
        Alert.alert('Authentication failed', 'Please try again.');
      }
    } catch {
      Alert.alert('Authentication failed', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const { width, height } = useWindowDimensions();
  const drawing = Math.max(width, height) * 1.05;
  const short = height < 560;
  const logo = short ? 88 : 132;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {heme && (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.backdrop, { left: width * 0.3, top: -drawing * 0.24 }]}
        >
          <MoleculeDrawing
            entry={heme}
            height={drawing}
            line={colors.navyRaised}
            plain
            weight={drawing / 80}
            width={drawing}
          />
        </View>
      )}
      <SafeAreaView style={styles.content}>
        {/* The drawing has a margin; this lines it up with the text. */}
        <View style={{ height: logo, marginLeft: -logo * 0.17 }}>
          <Logo size={logo} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          {short ? 'Swifty Protein' : 'Swifty\nProtein'}
        </Text>
        <Text style={styles.text}>
          {secured === false
            ? 'This device has no fingerprint, face or passcode set up, so the app cannot be locked.'
            : 'Small molecules from the Protein Data Bank, in 3D.'}
        </Text>
        <View style={styles.action}>
          {secured !== null && (
            <Button
              disabled={busy}
              label={secured ? 'Unlock' : 'Continue'}
              onPress={secured ? authenticate : onUnlock}
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFill, backgroundColor: colors.navy, overflow: 'hidden' },
  backdrop: { position: 'absolute' },
  content: { flex: 1, justifyContent: 'flex-end', padding: 28 },
  title: {
    color: colors.onNavy,
    flexShrink: 0,
    fontFamily: fonts.display,
    fontSize: 56,
    lineHeight: 58,
    marginTop: 20,
  },
  text: {
    color: colors.onNavyMuted,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 14,
    maxWidth: 320,
  },
  action: { alignItems: 'stretch', marginTop: 32, maxWidth: 420, minHeight: 56 },
});
