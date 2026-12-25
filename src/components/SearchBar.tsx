import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts } from '../theme';

type Props = { value: string; onChange: (text: string) => void };

export default function SearchBar({ value, onChange }: Props) {
  return (
    <View style={styles.bar}>
      <Feather color={colors.inkMuted} name="search" size={20} />
      <TextInput
        accessibilityLabel="Search ligands"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onChange}
        placeholder="Code or name"
        placeholderTextColor={colors.inkMuted}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
      {value !== '' && (
        <Pressable
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          onPress={() => onChange('')}
          style={styles.clear}
        >
          <Feather color={colors.ink} name="x" size={20} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    backgroundColor: colors.tile,
    borderRadius: 26,
    flexDirection: 'row',
    height: 52,
    paddingLeft: 18,
  },
  input: {
    alignSelf: 'stretch',
    color: colors.ink,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    paddingHorizontal: 12,
  },
  clear: { alignItems: 'center', height: 52, justifyContent: 'center', width: 52 },
});
