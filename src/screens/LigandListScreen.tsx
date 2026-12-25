import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import LigandTile, { TILE_HEIGHT } from '../components/LigandTile';
import Logo from '../components/Logo';
import SearchBar from '../components/SearchBar';
import { searchCatalog } from '../data/catalog';
import type { RootStackParamList } from '../navigation';
import { colors, fonts } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LigandList'>;

const GAP = 12;
const MARGIN = 16;
const MIN_TILE = 156;

export default function LigandListScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchCatalog(query), [query]);

  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  // Browsers report a width of zero before the first layout.
  const available = Math.max(MIN_TILE * 2, window.width - insets.left - insets.right - MARGIN * 2);
  const columns = Math.max(2, Math.floor((available + GAP) / (MIN_TILE + GAP)));
  const tileWidth = Math.floor((available - GAP * (columns - 1)) / columns);

  const open = useCallback((id: string) => navigation.navigate('LigandDetails', { id }), [navigation]);

  return (
    <View
      style={[
        styles.container,
        { paddingLeft: insets.left, paddingRight: insets.right, paddingTop: insets.top },
      ]}
    >
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text accessibilityRole="header" style={styles.title}>
            Ligands
          </Text>
          <Logo atom={colors.blue} line={colors.navy} size={48} />
        </View>
        <SearchBar onChange={setQuery} value={query} />
      </View>
      <FlatList
        // A list cannot change its number of columns, so turning the phone makes a new one.
        key={columns}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        data={results}
        getItemLayout={(_, index) => ({
          index,
          length: TILE_HEIGHT + GAP,
          offset: (TILE_HEIGHT + GAP) * index,
        })}
        initialNumToRender={6}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={({ id }) => id}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No ligand found</Text>
            <Text style={styles.emptyText}>Try a code like ATP, or part of a name like zinc.</Text>
          </View>
        }
        numColumns={columns}
        renderItem={({ item }) => <LigandTile entry={item} onOpen={open} width={tileWidth} />}
        windowSize={7}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.mist, flex: 1 },
  header: { paddingBottom: 12, paddingHorizontal: MARGIN },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 12,
    paddingTop: 16,
  },
  title: { color: colors.ink, fontFamily: fonts.display, fontSize: 40, lineHeight: 48 },
  content: { paddingHorizontal: MARGIN },
  row: { gap: GAP, marginBottom: GAP },
  empty: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 72 },
  emptyTitle: { color: colors.ink, fontFamily: fonts.title, fontSize: 22 },
  emptyText: {
    color: colors.inkMuted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 8,
    maxWidth: 280,
    textAlign: 'center',
  },
});
