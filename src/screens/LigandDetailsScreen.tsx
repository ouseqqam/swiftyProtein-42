import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '../components/Button';
import MoleculeDrawing from '../components/MoleculeDrawing';
import MoleculeViewer from '../components/MoleculeViewer';
import ViewerHeader from '../components/ViewerHeader';
import { findInCatalog } from '../data/catalog';
import { fetchLigand, type Ligand } from '../lib/ligand';
import type { RootStackParamList } from '../navigation';
import { colors, fonts } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LigandDetails'>;

export default function LigandDetailsScreen({ navigation, route }: Props) {
  const { id } = route.params;
  const [ligand, setLigand] = useState<Ligand | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    const controller = new AbortController();
    fetchLigand(id, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) setLigand(result);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn(`Could not load ligand ${id}:`, error);
        setFailed(true);
      }
    );
    return () => controller.abort();
  }, [id, attempt]);

  const retry = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  const entry = findInCatalog(id);
  const side = Math.min(width, height) * 0.62;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {ligand ? (
        <MoleculeViewer ligand={ligand} onBack={navigation.goBack} />
      ) : (
        <SafeAreaView style={styles.container}>
          <ViewerHeader onBack={navigation.goBack} title={id} />
          <View style={styles.message}>
            {entry && (
              <MoleculeDrawing
                entry={entry}
                height={side * 0.7}
                line={colors.navyLine}
                plain
                weight={3}
                width={side}
              />
            )}
            {failed ? (
              <>
                <Text style={styles.title}>Could not load {id}</Text>
                <Text style={styles.text}>Check your internet connection and try again.</Text>
                <Button label="Retry" onPress={retry} />
              </>
            ) : (
              <ActivityIndicator accessibilityLabel="Loading" color={colors.sky} size="large" />
            )}
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.navy, flex: 1 },
  message: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 24 },
  title: { color: colors.onNavy, fontFamily: fonts.title, fontSize: 24, marginTop: 24 },
  text: {
    color: colors.onNavyMuted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 28,
    marginTop: 8,
    textAlign: 'center',
  },
});
