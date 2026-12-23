import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, CalendarDays, Building2, Info, MessageSquare, Trash2 } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/common/EmptyState';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatDateTime } from '@/utils/format';
import type { NotificationItem } from '@/types';

const icons: Record<NotificationItem['type'], React.ReactNode> = {
  inquiry: <MessageSquare size={18} color={Colors.light.primary} />,
  appointment: <CalendarDays size={18} color={Colors.light.primary} />,
  listing: <Building2 size={18} color={Colors.light.primary} />,
  system: <Info size={18} color={Colors.light.primary} />,
};

export default function Notifications() {
  const user = useAppStore((s) => s.session.user);
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const clearNotifications = useAppStore((s) => s.clearNotifications);

  const items = notifications.filter((n) => n.userId === user?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unread = items.filter((n) => !n.read).length;

  const open = (item: NotificationItem) => {
    markNotificationRead(item.id);
    if (item.type === 'appointment') router.push('/(buyer)/appointments' as import('expo-router').Href);
    if (item.type === 'inquiry') router.push('/(buyer)/messages' as import('expo-router').Href);
  };

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>{unread ? `${unread} unread update${unread === 1 ? '' : 's'}` : 'You are all caught up'}</Text>
        </View>
        {items.length ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Mark all notifications as read" onPress={markAllNotificationsRead} style={styles.textBtn}>
            <Text style={styles.textBtnLabel}>Mark all read</Text>
          </Pressable>
        ) : null}
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon={<Bell size={28} color={Colors.light.primary} />} title="No notifications" message="Updates about your inquiries and visits will appear here." />}
        ListFooterComponent={items.length ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear all notifications" onPress={clearNotifications} style={styles.clear}>
            <Trash2 size={16} color={Colors.light.danger} />
            <Text style={styles.clearText}>Clear all</Text>
          </Pressable>
        ) : undefined}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => open(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}: ${item.body}`}
            style={({ pressed }) => [styles.card, !item.read && styles.cardUnread, pressed && styles.pressed]}
          >
            <View style={styles.icon}>{icons[item.type]}</View>
            <View style={{ flex: 1 }}>
              <View style={styles.titleRow}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                {!item.read ? <View style={styles.dot} /> : null}
              </View>
              <Text style={styles.body}>{item.body}</Text>
              <Text style={styles.time}>{formatDateTime(item.createdAt)}</Text>
            </View>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary, marginTop: 2 },
  textBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: '#EDF2EE' },
  textBtnLabel: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700' },
  list: { paddingHorizontal: Spacing.xl, gap: Spacing.md, paddingBottom: 120 },
  card: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.lg, borderRadius: Radius.lg, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.border },
  cardUnread: { backgroundColor: '#F3F8F4', borderColor: '#CFE0D4' },
  pressed: { opacity: 0.85 },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#E8EFEA', alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { ...Typography.bodyMedium, color: Colors.light.text, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.light.primary },
  body: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 4 },
  time: { ...Typography.caption, color: Colors.light.textSecondary, marginTop: 6 },
  clear: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: Spacing.md, marginTop: Spacing.sm },
  clearText: { ...Typography.small, color: Colors.light.danger, fontWeight: '600' },
});
