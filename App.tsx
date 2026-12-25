import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { AppState, BackHandler, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Navigation from './src/navigation';
import LockScreen from './src/screens/LockScreen';

SplashScreen.preventAutoHideAsync();

/** Browsers have no local authentication, so the web version is never locked. */
const LOCKABLE = Platform.OS !== 'web';

export default function App() {
  const [locked, setLocked] = useState(LOCKABLE);
  /** Nothing behind the lock is rendered before the first unlock. */
  const [opened, setOpened] = useState(!LOCKABLE);

  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
  });
  // If a font is broken, the system font is still better than no app.
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready && !LOCKABLE) SplashScreen.hide();
  }, [ready]);

  useEffect(() => {
    if (!LOCKABLE) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') setLocked(true);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!locked) return;
    // Without this, Android's back button would move the screens behind the lock.
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => subscription.remove();
  }, [locked]);

  const unlock = () => {
    setOpened(true);
    setLocked(false);
  };

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      {opened && (
        <View
          accessibilityElementsHidden={locked}
          importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}
          style={styles.fill}
        >
          <Navigation />
        </View>
      )}
      {locked && <LockScreen onUnlock={unlock} />}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
