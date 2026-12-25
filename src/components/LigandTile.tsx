import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { CatalogEntry } from '../data/catalog';
import { colors, fonts } from '../theme';
import MoleculeDrawing from './MoleculeDrawing';

export const TILE_HEIGHT = 212;
const PADDING = 14;

type Props = { entry: CatalogEntry; width: number; onOpen: (id: string) => void };

function LigandTile({ entry, width, onOpen }: Props) {
  return (
    <Pressable
      accessibilityLabel={`${entry.id}, ${entry.name}`}
      accessibilityRole="button"
      onPress={() => onOpen(entry.id)}
      style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}
    >
      <MoleculeDrawing entry={entry} height={104} width={width - PADDING * 2} />
      <Text style={styles.code}>{entry.id}</Text>
      <Text numberOfLines={2} style={styles.name}>
        {entry.name}
      </Text>
    </Pressable>
  );
}

export default memo(LigandTile);

const styles = StyleSheet.create({
  tile: {
    backgroundColor: colors.tile,
    borderRadius: 16,
    height: TILE_HEIGHT,
    padding: PADDING,
  },
  pressed: { backgroundColor: colors.sky },
  code: { color: colors.ink, fontFamily: fonts.display, fontSize: 22, lineHeight: 28, marginTop: 6 },
  name: { color: colors.inkMuted, fontFamily: fonts.body, fontSize: 13, lineHeight: 17 },
});
