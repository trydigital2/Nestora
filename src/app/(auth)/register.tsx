import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Screen } from '@/components/ui/Screen';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { registerSchema, type RegisterValues } from '@/features/auth/schemas';
import { useAppStore } from '@/store/useAppStore';

export default function Register() {
  const signInDemo = useAppStore((s) => s.signInDemo);
  const [role, setRole] = useState<'buyer' | 'agent'>('buyer');
  const { control, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', phone: '', role: 'buyer', password: '', confirmPassword: '' },
  });

  const pickRole = (r: 'buyer' | 'agent') => { setRole(r); setValue('role', r, { shouldValidate: true }); };

  const onSubmit = async (values: RegisterValues) => {
    await new Promise((r) => setTimeout(r, 800));
    signInDemo(role, {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    });
    router.replace((role === 'agent' ? '/(agent)' : '/(buyer)') as import('expo-router').Href);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>CREATE ACCOUNT</Text>
        <Text style={styles.title}>Join Nestora</Text>
        <Text style={styles.subtitle}>A premium marketplace for buyers, renters, and trusted agents.</Text>
      </View>

      <View style={styles.roleRow}>
        {(['buyer', 'agent'] as const).map((r) => (
          <Pressable key={r} onPress={() => pickRole(r)} style={[styles.roleCard, role === r && styles.roleCardActive]}>
            <Text style={[styles.roleTitle, role === r && styles.roleTitleActive]}>{r === 'buyer' ? 'Buyer / Renter' : 'Agent / Owner'}</Text>
            <Text style={[styles.roleSub, role === r && styles.roleSubActive]}>{r === 'buyer' ? 'Discover and save homes' : 'List and manage properties'}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.form}>
        <Controller control={control} name="fullName" render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Full name" placeholder="Your name" autoComplete="name" textContentType="name" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.fullName?.message} />
        )} />
        <Controller control={control} name="email" render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Email" placeholder="you@example.com" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" keyboardType="email-address" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message} />
        )} />
        <Controller control={control} name="phone" render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Phone number" placeholder="+1 555 000 0000" autoComplete="tel" textContentType="telephoneNumber" keyboardType="phone-pad" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.phone?.message} />
        )} />
        <Controller control={control} name="password" render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Password" placeholder="Create a password" autoComplete="new-password" textContentType="newPassword" secureTextEntry value={value} onChangeText={onChange} onBlur={onBlur} error={errors.password?.message} />
        )} />
        <Controller control={control} name="confirmPassword" render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Confirm password" placeholder="Re-enter password" autoComplete="new-password" textContentType="newPassword" secureTextEntry value={value} onChangeText={onChange} onBlur={onBlur} error={errors.confirmPassword?.message} />
        )} />
        <Text style={styles.terms}>By continuing, you agree to Nestora&apos;s Terms and Privacy Policy. Account is created in demo mode until Supabase is configured.</Text>
        <Button label="Create account" onPress={handleSubmit(onSubmit)} loading={isSubmitting} fullWidth />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Pressable onPress={() => router.replace('/(auth)/login' as import('expo-router').Href)}><Text style={styles.footerLink}>Sign in</Text></Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.xl, gap: 8 },
  eyebrow: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', letterSpacing: 1.2 },
  title: { ...Typography.title, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  roleRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
  roleCard: { flex: 1, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, backgroundColor: Colors.light.surface, gap: 4 },
  roleCardActive: { borderColor: Colors.light.primary, backgroundColor: '#EDF2EE' },
  roleTitle: { ...Typography.small, fontWeight: '700', color: Colors.light.text },
  roleTitleActive: { color: Colors.light.primary },
  roleSub: { ...Typography.caption, color: Colors.light.textSecondary },
  roleSubActive: { color: '#55706A' },
  form: { gap: Spacing.lg },
  terms: { ...Typography.caption, color: Colors.light.textSecondary, lineHeight: 18 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl, marginBottom: Spacing.lg },
  footerText: { ...Typography.body, color: Colors.light.textSecondary },
  footerLink: { ...Typography.body, color: Colors.light.primary, fontWeight: '700' },
});
