import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Shield, LogOut, Check, X } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

type AdminFilter = 'pending' | 'approved' | 'rejected' | 'all';
const filters: AdminFilter[] = ['pending', 'approved', 'rejected', 'all'];

export default function AdminDashboard() {
  const properties = useAppStore((s) => s.properties);
  const reviewProperty = useAppStore((s) => s.reviewProperty);
  const signOut = useAppStore((s) => s.signOut);
  const [filter, setFilter] = useState<AdminFilter>('pending');
  const pending = properties.filter((p) => p.status === 'pending');
  const approved = properties.filter((p) => p.status === 'approved');
  const rejected = properties.filter((p) => p.status === 'rejected');

  const visible = useMemo(
    () => (filter === 'all' ? properties : properties.filter((p) => p.status === filter)),
    [properties, filter],
  );

  const confirmReject = (id: string, title: string) => {
    Alert.alert('Reject listing', `Reject "${title}" from the approval queue?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => reviewProperty(id, 'rejected') },
    ]);
  };

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <View style={styles.eyebrowRow}><Shield size={14} color={Colors.light.primary} /><Text style={styles.eyebrow}>ADMIN</Text></View>
          <Text style={styles.title}>Platform overview</Text>
          <Text style={styles.subtitle}>Moderate listings and monitor activity.</Text>
        </View>
        <Pressable onPress={() => { signOut(); router.replace('/(auth)/welcome' as import('expo-router').Href); }} style={styles.logoutBtn} accessibilityRole="button" accessibilityLabel="Sign out"><LogOut size={18} color={Colors.light.text} /></Pressable>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statValue}>{properties.length}</Text><Text style={styles.statLabel}>Total listings</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{pending.length}</Text><Text style={styles.statLabel}>Pending</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{approved.length}</Text><Text style={styles.statLabel}>Approved</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{rejected.length}</Text><Text style={styles.statLabel}>Rejected</Text></View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Moderation queue</Text>
        <View style={styles.segment}>
          {filters.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === item }}
              style={[styles.seg, filter === item && styles.segActive]}
            >
              <Text style={[styles.segText, filter === item && styles.segTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={visible}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>No {filter === 'all' ? '' : `${filter} `}listings</Text><Text style={styles.emptyText}>Listings matching this status will appear here for review.</Text></View>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              style={{ flex: 1 }}
              accessibilityRole="button"
              accessibilityLabel={`Preview ${item.title}`}
              onPress={() => router.push(`/property/${item.id}` as import('expo-router').Href)}
            >
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>{item.city}, {item.state} · {item.agentName} · {item.status}</Text>
            </Pressable>
            <View style={styles.actions}>
              {item.status !== 'approved' ? (
                <Pressable style={[styles.iconBtn, styles.approve]} onPress={() => reviewProperty(item.id, 'approved')} accessibilityRole="button" accessibilityLabel={`Approve ${item.title}`}><Check size={16} color="#fff" /></Pressable>
              ) : null}
              {item.status !== 'rejected' ? (
                <Pressable style={[styles.iconBtn, styles.reject]} onPress={() => confirmReject(item.id, item.title)} accessibilityRole="button" accessibilityLabel={`Reject ${item.title}`}><X size={16} color="#fff" /></Pressable>
              ) : null}
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md, flexDirection: 'row', gap: Spacing.md },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrow: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', letterSpacing: 1.1 },
  title: { ...Typography.h2, color: Colors.light.text, marginTop: 4 },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary, marginTop: 4 },
  logoutBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.border, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: Spacing.md, paddingHorizontal: Spacing.xl },
  stat: { flex: 1, backgroundColor: Colors.light.surface, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.light.border },
  statValue: { fontSize: 24, fontWeight: '700', color: Colors.light.text },
  statLabel: { ...Typography.caption, color: Colors.light.textSecondary, marginTop: 4 },
  sectionHeader: { paddingHorizontal: Spacing.xl, marginTop: Spacing.xl, marginBottom: Spacing.sm, gap: Spacing.sm },
  sectionTitle: { ...Typography.h3, color: Colors.light.text },
  segment: { flexDirection: 'row', backgroundColor: '#ECEFED', borderRadius: Radius.md, padding: 4 },
  seg: { flex: 1, minHeight: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segActive: { backgroundColor: Colors.light.surface },
  segText: { ...Typography.caption, color: Colors.light.textSecondary, fontWeight: '700', textTransform: 'capitalize' },
  segTextActive: { color: Colors.light.primary },
  list: { paddingHorizontal: Spacing.xl, paddingBottom: 120, gap: Spacing.md },
  card: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.light.border, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  cardTitle: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700' },
  cardMeta: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  approve: { backgroundColor: '#5A8F72' },
  reject: { backgroundColor: '#C96B6B' },
  empty: { padding: Spacing.xl, backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, alignItems: 'center', gap: 6 },
  emptyTitle: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700' },
  emptyText: { ...Typography.small, color: Colors.light.textSecondary, textAlign: 'center' },
});
