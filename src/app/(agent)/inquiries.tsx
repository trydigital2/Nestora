import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Mail, Clock } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime } from '@/utils/format';
import type { InquiryStatus } from '@/types';

const statuses: ('all' | InquiryStatus)[] = ['all', 'new', 'responded', 'closed'];

export default function AgentInquiries() {
  const user = useAppStore((s) => s.session.user);
  const all = useAppStore((s) => s.inquiries);
  const [status, setStatus] = useState<'all' | InquiryStatus>('all');

  const inquiries = useMemo(() => all
    .filter((i) => i.agentId === user?.id || user?.role === 'agent')
    .filter((i) => status === 'all' || i.status === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [all, user?.id, user?.role, status]);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Inquiries</Text>
        <Text style={styles.subtitle}>Messages from interested buyers.</Text>
        <View style={styles.segment}>
          {statuses.map((s) => (
            <Pressable
              key={s}
              onPress={() => setStatus(s)}
              accessibilityRole="button"
              accessibilityState={{ selected: status === s }}
              style={[styles.seg, status === s && styles.segActive]}
            >
              <Text style={[styles.segText, status === s && styles.segTextActive]}>{s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={inquiries}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon={<Mail size={28} color={Colors.light.primary} />} title="No inquiries yet" message="When buyers contact you about a listing, their messages will appear here." />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.top}>
              <Image source={{ uri: item.propertyImage }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.buyerName}</Text>
                <Text style={styles.prop} numberOfLines={1}>{item.propertyTitle}</Text>
                <View style={styles.timeRow}><Clock size={12} color={Colors.light.textSecondary} /><Text style={styles.time}>{formatDateTime(item.createdAt)}</Text></View>
              </View>
              <Text style={styles.status}>{item.status}</Text>
            </View>
            <Text style={styles.message}>{item.message}</Text>
            <Pressable
              style={styles.reply}
              accessibilityRole="button"
              accessibilityLabel={`Reply to ${item.buyerName}`}
              onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: item.id } })}
            >
              <Text style={styles.replyText}>{item.status === 'new' ? 'Reply' : 'View conversation'}</Text>
            </Pressable>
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
  card: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, padding: Spacing.lg, gap: Spacing.md },
  top: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  thumb: { width: 54, height: 54, borderRadius: 12, backgroundColor: '#DDE3DE' },
  name: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700' },
  prop: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 2 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  time: { ...Typography.caption, color: Colors.light.textSecondary },
  status: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', textTransform: 'capitalize' },
  message: { ...Typography.body, color: Colors.light.textSecondary, lineHeight: 22 },
  reply: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: '#EDF2EE' },
  replyText: { ...Typography.small, color: Colors.light.primary, fontWeight: '700' },
});
