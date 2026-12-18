import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, ShieldCheck } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';

export default function Welcome() {
  const signInDemo = useAppStore((s) => s.signInDemo);

  const demo = (role: 'buyer' | 'agent' | 'admin') => {
    signInDemo(role);
    if (role === 'agent') router.replace('/(agent)' as import('expo-router').Href);
    else if (role === 'admin') router.replace('/(admin)' as import('expo-router').Href);
    else router.replace('/(buyer)' as import('expo-router').Href);
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1400&q=80&auto=format&fit=crop' }} style={styles.hero} contentFit="cover" />
      <View style={styles.scrim} />
      <SafeAreaView style={styles.content} edges={['top', 'bottom']}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}><Building2 size={18} color={Colors.light.primary} /></View>
          <Text style={styles.brand}>Nestora</Text>
        </View>

        <View style={styles.middle}>
          <Text style={styles.eyebrow}>PREMIUM REAL ESTATE</Text>
          <Text style={styles.title}>Find your place. Build your future.</Text>
          <Text style={styles.subtitle}>Buy, rent, and list beautiful properties with a trusted marketplace experience.</Text>
        </View>

        <View style={styles.card}>
          <Button label="Sign in" onPress={() => router.push('/(auth)/login' as import('expo-router').Href)} fullWidth />
          <Button label="Create account" onPress={() => router.push('/(auth)/register' as import('expo-router').Href)} variant="outline" fullWidth />
          <View style={styles.dividerRow}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>quick demo access</Text>
            <View style={styles.line} />
          </View>
          <View style={styles.demoRow}>
            <DemoPill label="Buyer" onPress={() => demo('buyer')} />
            <DemoPill label="Agent" onPress={() => demo('agent')} />
            <DemoPill label="Admin" onPress={() => demo('admin')} />
          </View>
          <View style={styles.noteRow}>
            <ShieldCheck size={14} color={Colors.light.textSecondary} />
            <Text style={styles.note}>Demo mode uses local sample data.</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function DemoPill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${label.toLowerCase()} demo`} hitSlop={6} style={({ pressed }) => [styles.demoPill, pressed && styles.demoPillPressed]}>
      <Text style={styles.demoPillText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.primary },
  hero: { ...StyleSheet.absoluteFill },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,35,31,0.38)' },
  content: { flex: 1, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg, justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: Spacing.sm },
  logoMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(248,248,245,0.95)', alignItems: 'center', justifyContent: 'center' },
  brand: { color: '#F7F8F6', fontSize: 22, fontWeight: '700', letterSpacing: 0.3 },
  middle: { marginTop: 40, gap: 10 },
  eyebrow: { color: '#DCE6DF', fontSize: 12, fontWeight: '700', letterSpacing: 1.4 },
  title: { color: '#FFFFFF', fontSize: 40, lineHeight: 46, fontWeight: '700', maxWidth: 340 },
  subtitle: { color: '#E7ECE9', fontSize: 16, lineHeight: 24, maxWidth: 320 },
  card: { backgroundColor: 'rgba(248,248,245,0.96)', borderRadius: Radius.xl, padding: Spacing.xl, gap: Spacing.md },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  line: { flex: 1, height: 1, backgroundColor: '#DCE2DD' },
  dividerText: { ...Typography.caption, color: Colors.light.textSecondary },
  demoRow: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  demoPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    backgroundColor: '#E8ECE8',
  },
  demoPillPressed: { opacity: 0.85 },
  demoPillText: {
    color: Colors.light.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  noteRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  note: { ...Typography.caption, color: Colors.light.textSecondary },
});
