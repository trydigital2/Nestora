import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { CalendarDays, Clock } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime } from '@/utils/format';

type VisitFilter = 'all' | 'pending' | 'confirmed' | 'completed';
const filters: VisitFilter[] = ['all', 'pending', 'confirmed', 'completed'];

export default function AgentAppointments() {
  const user = useAppStore((s) => s.session.user);
  const allAppointments = useAppStore((s) => s.appointments);
  const updateAppointmentStatus = useAppStore((s) => s.updateAppointmentStatus);
  const [filter, setFilter] = useState<VisitFilter>('all');

  const appointments = useMemo(() => {
    const mine = allAppointments.filter((a) => a.agentId === user?.id);
    const filtered = filter === 'all' ? mine : mine.filter((a) => a.status === filter);
    return [...filtered].sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
  }, [allAppointments, user?.id, filter]);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Visit requests</Text>
        <Text style={styles.subtitle}>Confirm or manage property tours.</Text>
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
        data={appointments}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon={<CalendarDays size={28} color={Colors.light.primary} />} title={filter === 'all' ? 'No visit requests' : `No ${filter} visits`} message="Appointment requests from buyers will show up here." />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable accessibilityRole="button" accessibilityLabel={`View ${item.propertyTitle}`} onPress={() => router.push(`/property/${item.propertyId}` as import('expo-router').Href)}>
              <Image source={{ uri: item.propertyImage }} style={styles.image} />
            </Pressable>
            <View style={styles.body}>
              <View style={styles.row}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.propertyTitle}</Text>
                <Text style={styles.status}>{item.status.replace('_', ' ')}</Text>
              </View>
              <Text style={styles.meta}>{item.buyerName}</Text>
              <View style={styles.timeRow}><Clock size={13} color={Colors.light.textSecondary} /><Text style={styles.time}>{formatDateTime(item.scheduledAt)}</Text></View>
              {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
              {item.status === 'pending' ? (
                <View style={styles.actions}>
                  <Pressable style={[styles.btn, styles.btnPrimary]} accessibilityRole="button" accessibilityLabel={`Accept visit from ${item.buyerName}`} onPress={() => updateAppointmentStatus(item.id, 'confirmed')}><Text style={styles.btnPrimaryText}>Accept</Text></Pressable>
                  <Pressable style={[styles.btn, styles.btnGhost]} accessibilityRole="button" accessibilityLabel={`Decline visit from ${item.buyerName}`} onPress={() => updateAppointmentStatus(item.id, 'cancelled')}><Text style={styles.btnGhostText}>Decline</Text></Pressable>
                </View>
              ) : item.status === 'confirmed' ? (
                <Pressable style={[styles.btn, styles.btnGhost, { alignSelf: 'flex-start', marginTop: 8 }]} accessibilityRole="button" accessibilityLabel={`Mark visit with ${item.buyerName} completed`} onPress={() => updateAppointmentStatus(item.id, 'completed')}><Text style={styles.btnGhostText}>Mark completed</Text></Pressable>
              ) : null}
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md, gap: 4 },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  segment: { flexDirection: 'row', backgroundColor: '#ECEFED', borderRadius: Radius.md, padding: 4, marginTop: Spacing.sm },
  seg: { flex: 1, minHeight: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segActive: { backgroundColor: Colors.light.surface },
  segText: { ...Typography.caption, color: Colors.light.textSecondary, fontWeight: '700', textTransform: 'capitalize' },
  segTextActive: { color: Colors.light.primary },
  list: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: 120 },
  card: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, overflow: 'hidden' },
  image: { width: '100%', height: 140, backgroundColor: '#DDE3DE' },
  body: { padding: Spacing.lg, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  cardTitle: { ...Typography.h3, color: Colors.light.text, flex: 1 },
  status: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', textTransform: 'capitalize' },
  meta: { ...Typography.small, color: Colors.light.textSecondary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  time: { ...Typography.small, color: Colors.light.textSecondary },
  note: { ...Typography.small, color: Colors.light.textSecondary, backgroundColor: '#F6F7F4', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  btnPrimary: { backgroundColor: Colors.light.primary },
  btnPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  btnGhost: { backgroundColor: '#F3F5F2' },
  btnGhostText: { color: Colors.light.text, fontWeight: '700', fontSize: 13 },
});
