import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { colors } from '../theme';

type Props = { value: string; onChange: (text: string) => void };

export default function SearchBar({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);

  const close = () => {
    onChange('');
    setOpen(false);
  };

  if (!open) {
    return (
      <View style={styles.bar}>
        <Text accessibilityRole="header" style={styles.title}>
          Ligand list
        </Text>
        <TouchableOpacity
          accessibilityLabel="Search"
          accessibilityRole="button"
          onPress={() => setOpen(true)}
          style={styles.icon}
        >
          <FontAwesome name="search" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.bar}>
      <TouchableOpacity
        accessibilityLabel="Close search"
        accessibilityRole="button"
        onPress={close}
        style={styles.icon}
      >
        <AntDesign name="arrow-left" size={24} color={colors.text} />
      </TouchableOpacity>
      <TextInput
        accessibilityLabel="Search ligands"
        autoCapitalize="characters"
        autoCorrect={false}
        autoFocus
        onChangeText={onChange}
        placeholder="Search..."
        placeholderTextColor={colors.muted}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 64,
    paddingHorizontal: 16,
  },
  title: { color: colors.text, fontSize: 24, fontWeight: 'bold', marginLeft: 8 },
  icon: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 },
  input: {
    borderColor: colors.text,
    borderRadius: 22,
    borderWidth: 2,
    color: colors.text,
    flex: 1,
    fontSize: 16,
    height: 44,
    marginLeft: 4,
    paddingHorizontal: 16,
  },
});
