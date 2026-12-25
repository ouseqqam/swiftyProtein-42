import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '../theme';

type Props = { label: string; onPress: () => void; disabled?: boolean };

export default function Button({ label, onPress, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.sky,
    borderRadius: 28,
    justifyContent: 'center',
    minHeight: 56,
    minWidth: 180,
    paddingHorizontal: 32,
  },
  dim: { opacity: 0.6 },
  label: { color: colors.navy, fontFamily: fonts.strong, fontSize: 18 },
});
