import { Pressable, StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/theme';

export function IconBadge({
  children,
  onPress,
  size = 42,
  tone = 'surface',
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  size?: number;
  tone?: 'surface' | 'soft';
  accessibilityLabel?: string;
}) {
  const body = (
    <View style={[styles.base, { width: size, height: size, borderRadius: size / 2 }, tone === 'soft' && styles.soft]}>{children}</View>
  );
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => pressed && styles.pressed}
      >
        {body}
      </Pressable>
    );
  }
  return body;
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soft: { backgroundColor: '#EDF2EE', borderColor: '#EDF2EE' },
  pressed: { opacity: 0.75 },
});
