import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';

type Props = { title: string; onBack: () => void; onShare?: () => void; sharing?: boolean };

export default function ViewerHeader({ title, onBack, onShare, sharing = false }: Props) {
  return (
    <View style={styles.row}>
      <RoundButton icon="arrow-left" label="Back" onPress={onBack} />
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {onShare ? (
        <RoundButton disabled={sharing} icon="share" label="Share" onPress={onShare} />
      ) : (
        <View style={styles.space} />
      )}
    </View>
  );
}

type RoundButtonProps = {
  icon: ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

function RoundButton({ icon, label, onPress, disabled }: RoundButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}
    >
      <Feather color={colors.onNavy} name={icon} size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  title: { color: colors.onNavy, fontFamily: fonts.display, fontSize: 28, lineHeight: 34 },
  button: {
    alignItems: 'center',
    backgroundColor: colors.navyRaised,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  dim: { opacity: 0.5 },
  space: { height: 48, width: 48 },
});
