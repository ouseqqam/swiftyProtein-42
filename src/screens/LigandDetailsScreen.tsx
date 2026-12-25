import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import MoleculeViewer from '../components/MoleculeViewer';
import { fetchLigand, type Ligand } from '../lib/ligand';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LigandDetails'>;

export default function LigandDetailsScreen({ route }: Props) {
  const { id } = route.params;
  const [ligand, setLigand] = useState<Ligand | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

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

  if (ligand) return <MoleculeViewer ligand={ligand} />;

  if (failed) {
    const retry = () => {
      setFailed(false);
      setAttempt((n) => n + 1);
    };
    return (
      <View style={styles.message}>
        <Text style={styles.title}>Could not load {id}</Text>
        <Text style={styles.text}>Check your internet connection and try again.</Text>
        <TouchableOpacity accessibilityRole="button" onPress={retry} style={styles.button}>
          <Text style={styles.label}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.message}>
      <ActivityIndicator accessibilityLabel="Loading" color={colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    alignItems: 'center',
    backgroundColor: colors.viewer,
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: { color: colors.onViewer, fontSize: 20, fontWeight: 'bold' },
  text: { color: colors.onViewer, fontSize: 16, marginTop: 8, textAlign: 'center' },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 24,
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 48,
    minWidth: 160,
  },
  label: { color: colors.text, fontSize: 18, fontWeight: 'bold' },
});
