import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Plus, Building2, MessageSquare, CalendarDays, TrendingUp } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export default function AgentDashboard() {
  const user = useAppStore((s) => s.session.user);
  const properties = useAppStore((s) => s.properties).filter((p) => p.agentId === user?.id);
  const inquiries = useAppStore((s) => s.inquiries).filter((i) => i.agentId === user?.id);
  const appointments = useAppStore((s) => s.appointments).filter((a) => a.agentId === user?.id);
  const pending = appointments.filter((a) => a.status === 'pending').length;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>AGENT DASHBOARD</Text>
          <Text style={styles.title}>Hello, {user?.fullName?.split(' ')[0] || 'Agent'}</Text>
          <Text style={styles.subtitle}>Here&apos;s what&apos;s happening with your listings.</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="Listings" value={String(properties.length)} icon={<Building2 size={18} color={Colors.light.primary} />} onPress={() => router.push('/(agent)/listings' as import('expo-router').Href)} />
        <Stat label="Inquiries" value={String(inquiries.length)} icon={<MessageSquare size={18} color={Colors.light.primary} />} onPress={() => router.push('/(agent)/inquiries' as import('expo-router').Href)} />
        <Stat label="Pending visits" value={String(pending)} icon={<CalendarDays size={18} color={Colors.light.primary} />} onPress={() => router.push('/(agent)/appointments' as import('expo-router').Href)} />
        <Stat label="Active" value={String(properties.filter((p) => p.status === 'approved').length)} icon={<TrendingUp size={18} color={Colors.light.primary} />} onPress={() => router.push('/(agent)/listings' as import('expo-router').Href)} />
      </View>

      <Pressable style={styles.createBtn} accessibilityRole="button" accessibilityLabel="Manage listings" onPress={() => router.push('/(agent)/listings' as import('expo-router').Href)}>
        <View style={styles.createIcon}><Plus size={20} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.createTitle}>Manage your listings</Text>
          <Text style={styles.createSub}>Add, edit, and track property performance.</Text>
        </View>
      </Pressable>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Recent inquiries</Text>
          {inquiries.length ? (
            <Pressable accessibilityRole="button" accessibilityLabel="View all inquiries" onPress={() => router.push('/(agent)/inquiries' as import('expo-router').Href)}>
              <Text style={styles.panelLink}>See all</Text>
            </Pressable>
          ) : null}
        </View>
        {inquiries.slice(0, 3).map((inq) => (
          <Pressable
            key={inq.id}
            style={({ pressed }) => [styles.inqRow, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Open inquiry from ${inq.buyerName}`}
            onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: inq.id } })}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.inqName}>{inq.buyerName}</Text>
              <Text style={styles.inqMsg} numberOfLines={1}>{inq.message}</Text>
            </View>
            <Text style={styles.inqStatus}>{inq.status}</Text>
          </Pressable>
        ))}
        {inquiries.length === 0 ? <Text style={styles.empty}>No inquiries yet.</Text> : null}
      </View>
    </Screen>
  );
}

function Stat({ label, value, icon, onPress }: { label: string; value: string; icon: React.ReactNode; onPress?: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.stat, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.sm, marginBottom: Spacing.xl },
  eyebrow: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', letterSpacing: 1.1 },
  title: { ...Typography.h2, color: Colors.light.text, marginTop: 4 },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary, marginTop: 4 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  stat: { width: '47%', backgroundColor: Colors.light.surface, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.light.border, gap: 6 },
  statIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: Colors.light.text },
  statLabel: { ...Typography.small, color: Colors.light.textSecondary },
  createBtn: { marginTop: Spacing.xl, backgroundColor: Colors.light.primary, borderRadius: Radius.lg, padding: Spacing.lg, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  createIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  createTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  createSub: { color: '#D7E3DE', ...Typography.small, marginTop: 2 },
  panel: { marginTop: Spacing.xl, backgroundColor: Colors.light.surface, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.light.border, gap: Spacing.md },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  panelTitle: { ...Typography.h3, color: Colors.light.text },
  panelLink: { ...Typography.small, color: Colors.light.primary, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  inqRow: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F0F2EF' },
  inqName: { ...Typography.bodyMedium, color: Colors.light.text },
  inqMsg: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 2 },
  inqStatus: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', textTransform: 'capitalize' },
  empty: { ...Typography.body, color: Colors.light.textSecondary },
});
