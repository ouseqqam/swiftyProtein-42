import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A choice between a few options, with the current one filled in. */
export default function Segments<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View accessibilityLabel={label} accessibilityRole="radiogroup" style={styles.group}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            aria-checked={active}
            onPress={() => onChange(option.value)}
            style={[styles.option, active && styles.active]}
          >
            <Text style={[styles.text, active && styles.activeText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { backgroundColor: colors.navy, borderRadius: 22, flex: 1, flexDirection: 'row' },
  option: {
    alignItems: 'center',
    borderRadius: 22,
    flex: 1,
    height: 44,
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.onNavy },
  text: { color: colors.onNavyMuted, fontFamily: fonts.strong, fontSize: 14 },
  activeText: { color: colors.navy },
});
