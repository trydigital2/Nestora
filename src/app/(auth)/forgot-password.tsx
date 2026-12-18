import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, CheckCircle2 } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { forgotSchema, type ForgotValues } from '@/features/auth/schemas';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    setSent(true);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>PASSWORD RESET</Text>
        <Text style={styles.title}>Forgot your password?</Text>
        <Text style={styles.subtitle}>Enter your email and we&apos;ll send a reset link when Supabase Auth is configured.</Text>
      </View>

      {sent ? (
        <View style={styles.successBox}>
          <View style={styles.successIcon}><CheckCircle2 size={26} color={Colors.light.primary} /></View>
          <Text style={styles.successTitle}>Check your inbox</Text>
          <Text style={styles.successText}>If an account exists for this email, a reset link will be sent. In this demo build, no email is dispatched.</Text>
          <Button label="Back to sign in" onPress={() => router.replace('/(auth)/login' as import('expo-router').Href)} fullWidth style={{ marginTop: Spacing.md }} />
        </View>
      ) : (
        <View style={styles.form}>
          <Controller control={control} name="email" render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address"
              value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message}
              rightIcon={<Mail size={18} color={Colors.light.textSecondary} />} />
          )} />
          <Button label="Send reset link" onPress={handleSubmit(onSubmit)} loading={isSubmitting} fullWidth />
          <Button label="Back to sign in" onPress={() => router.back()} variant="ghost" fullWidth />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.xxl, gap: 8 },
  eyebrow: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', letterSpacing: 1.2 },
  title: { ...Typography.title, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  form: { gap: Spacing.lg },
  successBox: { backgroundColor: Colors.light.surface, borderRadius: Radius.xl, padding: Spacing.xl, borderWidth: 1, borderColor: Colors.light.border, alignItems: 'center', gap: 8 },
  successIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  successTitle: { ...Typography.h3, color: Colors.light.text },
  successText: { ...Typography.body, color: Colors.light.textSecondary, textAlign: 'center' },
});
