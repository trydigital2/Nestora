import { forwardRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps, Pressable } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  rightIcon?: React.ReactNode;
  containerStyle?: object;
}

export const Input = forwardRef<TextInput, Props>(function Input(
  { label, error, hint, secureTextEntry, rightIcon, containerStyle, style, ...props },
  ref
) {
  const [hidden, setHidden] = useState(!!secureTextEntry);
  const isPassword = !!secureTextEntry;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrap, error ? styles.inputError : null]}>
        <TextInput
          ref={ref as any}
          placeholderTextColor={Colors.light.textSecondary}
          style={[styles.input, style]}
          secureTextEntry={isPassword ? hidden : false}
          {...props}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((v) => !v)}
            hitSlop={8}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            {hidden ? <EyeOff size={18} color={Colors.light.textSecondary} /> : <Eye size={18} color={Colors.light.textSecondary} />}
          </Pressable>
        ) : rightIcon ? (
          <View style={styles.iconBtn}>{rightIcon}</View>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { ...Typography.small, color: Colors.light.text, fontWeight: '600' },
  inputWrap: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.light.text,
    paddingVertical: 12,
  },
  inputError: { borderColor: '#D97A7A' },
  iconBtn: { paddingLeft: 8 },
  error: { ...Typography.caption, color: '#C85C5C' },
  hint: { ...Typography.caption, color: Colors.light.textSecondary },
});
