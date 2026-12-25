import * as LocalAuthentication from 'expo-local-authentication';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Alert, AppState, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import logo from '../../assets/logo.png';
import { colors } from '../theme';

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

  return (
    <View style={styles.container}>
      <Image source={logo} style={styles.logo} accessibilityLabel="Swifty Protein" />
      {secured === false && (
        <Text style={styles.hint}>
          This device has no fingerprint, face or passcode set up, so the app cannot be locked.
        </Text>
      )}
      {secured !== null && (
        <TouchableOpacity
          accessibilityRole="button"
          disabled={busy}
          onPress={secured ? authenticate : onUnlock}
          style={[styles.button, busy && styles.busy]}
        >
          <Text style={styles.label}>{secured ? 'Unlock' : 'Continue'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: 24,
  },
  logo: { height: 260, width: 260 },
  hint: { color: colors.muted, fontSize: 15, marginTop: 16, maxWidth: 320, textAlign: 'center' },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 24,
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 48,
    minWidth: 200,
    paddingHorizontal: 24,
  },
  busy: { opacity: 0.5 },
  label: { color: colors.text, fontSize: 20, fontWeight: 'bold' },
});
