import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';
import { useAppStore } from '@/store/useAppStore';

export default function Login() {
  const signInDemo = useAppStore((s) => s.signInDemo);
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError('');
    await new Promise((r) => setTimeout(r, 700));
    // Demo auth: known accounts map to roles; unknown emails fall back to buyer demo.
    const map: Record<string, 'buyer' | 'agent' | 'admin'> = {
      'alex@example.com': 'buyer',
      'sophia@nestora.com': 'agent',
      'admin@nestora.com': 'admin',
    };
    const email = values.email.trim().toLowerCase();
    const role = map[email] ?? 'buyer';
    const demoLabel = role === 'agent' ? 'Agent' : role === 'admin' ? 'Admin' : 'Buyer';
    signInDemo(role, { email: values.email.trim(), fullName: values.email.trim().split('@')[0] || demoLabel });
    router.replace((role === 'agent' ? '/(agent)' : role === 'admin' ? '/(admin)' : '/(buyer)') as import('expo-router').Href);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>WELCOME BACK</Text>
        <Text style={styles.title}>Sign in to Nestora</Text>
        <Text style={styles.subtitle}>Find, manage, and move into places you love.</Text>
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Email" placeholder="you@example.com" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" keyboardType="email-address"
              value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message}
              rightIcon={<Mail size={18} color={Colors.light.textSecondary} />} />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Password" placeholder="Enter your password" autoComplete="password" textContentType="password" secureTextEntry
              value={value} onChangeText={onChange} onBlur={onBlur} error={errors.password?.message} />
          )}
        />
        <Pressable onPress={() => router.push('/(auth)/forgot-password' as import('expo-router').Href)} style={styles.forgotWrap}>
          <Text style={styles.forgot}>Forgot password?</Text>
        </Pressable>
        {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}
        <Button label="Sign in" onPress={handleSubmit(onSubmit)} loading={isSubmitting} fullWidth />
      </View>

      <View style={styles.demoBox}>
        <Text style={styles.demoTitle}>Demo accounts</Text>
        <Text style={styles.demoText}>Buyer: alex@example.com</Text>
        <Text style={styles.demoText}>Agent: sophia@nestora.com</Text>
        <Text style={styles.demoText}>Admin: admin@nestora.com</Text>
        <Text style={styles.demoHint}>Any email/password (6+ chars) works in demo mode.</Text>
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>New to Nestora? </Text>
        <Pressable onPress={() => router.push('/(auth)/register' as import('expo-router').Href)}>
          <Text style={styles.footerLink}>Create account</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.xxl, gap: 8 },
  eyebrow: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', letterSpacing: 1.2 },
  title: { ...Typography.title, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  form: { gap: Spacing.lg },
  forgotWrap: { alignSelf: 'flex-end', marginTop: -4 },
  forgot: { ...Typography.small, color: Colors.light.primary, fontWeight: '600' },
  serverError: { ...Typography.small, color: Colors.light.danger, backgroundColor: '#FBF0F0', padding: 12, borderRadius: 10 },
  demoBox: { marginTop: Spacing.xxl, padding: Spacing.lg, backgroundColor: '#EDF2EE', borderRadius: 16, gap: 4 },
  demoTitle: { ...Typography.small, fontWeight: '700', color: Colors.light.primary, marginBottom: 4 },
  demoText: { ...Typography.caption, color: Colors.light.text },
  demoHint: { ...Typography.caption, color: Colors.light.textSecondary, marginTop: 4 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xxl },
  footerText: { ...Typography.body, color: Colors.light.textSecondary },
  footerLink: { ...Typography.body, color: Colors.light.primary, fontWeight: '700' },
});
