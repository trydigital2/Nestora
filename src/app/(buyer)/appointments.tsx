import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { CalendarDays, Clock, MapPin } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime } from '@/utils/format';
import type { Appointment } from '@/types';

export default function BuyerAppointments() {
  const user = useAppStore((s) => s.session.user);
  const appointments = useAppStore((s) => s.appointments);
  const updateAppointmentStatus = useAppStore((s) => s.updateAppointmentStatus);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const mine = appointments.filter((a) => a.buyerId === user?.id);
  const [now] = useState(() => Date.now());
  const data = useMemo(() => {
    return mine.filter((a) => tab === 'upcoming' ? new Date(a.scheduledAt).getTime() >= now && a.status !== 'completed' && a.status !== 'cancelled' : new Date(a.scheduledAt).getTime() < now || a.status === 'completed' || a.status === 'cancelled');
  }, [mine, tab, now]);

  const confirmCancel = (item: Appointment) => {
    Alert.alert('Cancel visit', `Cancel your visit to ${item.propertyTitle}?`, [
      { text: 'Keep visit', style: 'cancel' },
      { text: 'Cancel visit', style: 'destructive', onPress: () => updateAppointmentStatus(item.id, 'cancelled') },
    ]);
  };

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Visits</Text>
        <Text style={styles.subtitle}>Manage your property appointments.</Text>
        <View style={styles.segment}>
          {(['upcoming', 'past'] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              accessibilityRole="button"
              accessibilityState={{ selected: tab === t }}
              style={[styles.seg, tab === t && styles.segActive]}
            >
              <Text style={[styles.segText, tab === t && styles.segTextActive]}>{t === 'upcoming' ? 'Upcoming' : 'Past'}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon={<CalendarDays size={28} color={Colors.light.primary} />} title={`No ${tab} visits`} message={tab === 'upcoming' ? 'Schedule a visit from any property details page.' : 'Your completed and past visits will appear here.'} />}
        renderItem={({ item }) => <AppointmentCard item={item} onCancel={() => confirmCancel(item)} />}
      />
    </Screen>
  );
}

function AppointmentCard({ item, onCancel }: { item: Appointment; onCancel: () => void }) {
  const statusColor = item.status === 'confirmed' ? '#4F8A6A' : item.status === 'pending' ? '#B8892E' : item.status === 'cancelled' ? '#C85C5C' : Colors.light.textSecondary;
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`View ${item.propertyTitle}`} onPress={() => router.push(`/property/${item.propertyId}` as import('expo-router').Href)}>
        <Image source={{ uri: item.propertyImage }} style={styles.image} />
      </Pressable>
      <View style={styles.cardBody}>
        <View style={styles.row}><Text style={styles.cardTitle} numberOfLines={1}>{item.propertyTitle}</Text><Text style={[styles.status, { color: statusColor }]}>{item.status.replace('_', ' ')}</Text></View>
        <View style={styles.meta}><MapPin size={13} color={Colors.light.textSecondary} /><Text style={styles.metaText} numberOfLines={1}>{item.propertyAddress}</Text></View>
        <View style={styles.meta}><Clock size={13} color={Colors.light.textSecondary} /><Text style={styles.metaText}>{formatDateTime(item.scheduledAt)}</Text></View>
        {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        <Text style={styles.agent}>with {item.agentName}</Text>
        {item.status === 'pending' || item.status === 'confirmed' ? (
          <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel={`Cancel visit to ${item.propertyTitle}`} style={styles.cancelBtn}><Text style={styles.cancelText}>Cancel request</Text></Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, gap: 6 },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  segment: { flexDirection: 'row', backgroundColor: '#ECEFED', borderRadius: Radius.md, padding: 4, marginTop: Spacing.sm },
  seg: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segActive: { backgroundColor: Colors.light.surface },
  segText: { ...Typography.small, color: Colors.light.textSecondary, fontWeight: '600' },
  segTextActive: { color: Colors.light.primary },
  list: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: 120 },
  card: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, overflow: 'hidden' },
  image: { height: 150, width: '100%', backgroundColor: '#DDE3DE' },
  cardBody: { padding: Spacing.lg, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'center' },
  cardTitle: { ...Typography.h3, color: Colors.light.text, flex: 1 },
  status: { ...Typography.caption, fontWeight: '700', textTransform: 'capitalize' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { ...Typography.small, color: Colors.light.textSecondary, flex: 1 },
  note: { ...Typography.small, color: Colors.light.textSecondary, backgroundColor: '#F6F7F4', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, marginTop: 4 },
  agent: { ...Typography.caption, color: Colors.light.primary, marginTop: 4, fontWeight: '600' },
  cancelBtn: { alignSelf: 'flex-start', marginTop: 6 },
  cancelText: { ...Typography.small, color: Colors.light.danger, fontWeight: '600' },
});
