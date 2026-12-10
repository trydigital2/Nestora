import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost';
type Size = 'md' | 'lg';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
  accessibilityLabel?: string;
}

export function Button({ label, onPress, variant = 'primary', size = 'lg', loading, disabled, icon, style, fullWidth, accessibilityLabel }: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: isDisabled, busy: !!loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        styles[size],
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : Colors.light.primary} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.label, styles[`${variant}Label` as const], icon ? styles.labelWithIcon : null]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fullWidth: { alignSelf: 'stretch' },
  md: { minHeight: 44, paddingHorizontal: Spacing.lg },
  lg: { minHeight: 52, paddingHorizontal: Spacing.xl },
  primary: { backgroundColor: Colors.light.primary },
  secondary: { backgroundColor: '#E8ECE8' },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.light.border },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.9, transform: [{ scale: 0.995 }] },
  disabled: { opacity: 0.55 },
  label: { ...Typography.bodyMedium },
  primaryLabel: { color: '#FFFFFF' },
  secondaryLabel: { color: Colors.light.primary },
  outlineLabel: { color: Colors.light.text },
  ghostLabel: { color: Colors.light.primary },
  labelWithIcon: { marginLeft: Spacing.sm },
});
