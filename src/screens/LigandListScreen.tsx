import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SearchBar from '../components/SearchBar';
import { ligands } from '../data/ligands';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LigandList'>;

export default function LigandListScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const prefix = query.trim().toUpperCase();
    return ligands.filter((id) => id.startsWith(prefix));
  }, [query]);

  return (
    <SafeAreaView style={styles.container}>
      <SearchBar value={query} onChange={setQuery} />
      <FlatList
        contentContainerStyle={styles.content}
        data={results}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(id) => id}
        ListEmptyComponent={<Text style={styles.empty}>No ligand found</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate('LigandDetails', { id: item })}
            style={styles.row}
          >
            <Text style={styles.label}>{item}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1 },
  content: { gap: 16, paddingBottom: 24, paddingHorizontal: 24, paddingTop: 8 },
  row: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 48,
  },
  label: { color: colors.text, fontSize: 18, fontWeight: 'bold' },
  empty: { color: colors.muted, fontSize: 18, marginTop: 32, textAlign: 'center' },
});
