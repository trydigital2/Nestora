import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ChevronRight, MessageSquare } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/common/EmptyState';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatDateTime } from '@/utils/format';

export default function Messages() {
  const user = useAppStore((s) => s.session.user);
  const inquiries = useAppStore((s) => s.inquiries);
  const messages = useAppStore((s) => s.messages);

  const latestByInquiry = messages.reduce<Record<string, string>>((acc, message) => {
    if (!acc[message.inquiryId] || message.createdAt > acc[message.inquiryId]) acc[message.inquiryId] = message.createdAt;
    return acc;
  }, {});

  const items = inquiries
    .filter((i) => i.buyerId === user?.id)
    .sort((a, b) => (latestByInquiry[b.id] || b.createdAt).localeCompare(latestByInquiry[a.id] || a.createdAt));

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>Conversations with property agents.</Text>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon={<MessageSquare size={28} color={Colors.light.primary} />}
            title="No conversations yet"
            message="Contact an agent from any property to start a conversation."
            actionLabel="Explore homes"
            onAction={() => router.push('/(buyer)/explore' as import('expo-router').Href)}
          />
        }
        renderItem={({ item }) => {
          const thread = messages.filter((m) => m.inquiryId === item.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          const last = thread[thread.length - 1];
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Conversation with ${item.agentName} about ${item.propertyTitle}`}
              onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: item.id } })}
            >
              <Image source={{ uri: item.propertyImage }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <View style={styles.row}>
                  <Text style={styles.name} numberOfLines={1}>{item.agentName}</Text>
                  <Text style={styles.time}>{formatDateTime(last?.createdAt || item.createdAt)}</Text>
                </View>
                <Text style={styles.property} numberOfLines={1}>{item.propertyTitle}</Text>
                <Text style={styles.preview} numberOfLines={1}>{last?.text || item.message}</Text>
              </View>
              <ChevronRight size={18} color={Colors.light.textSecondary} />
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md, gap: 2 },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  list: { paddingHorizontal: Spacing.xl, gap: Spacing.md, paddingBottom: 120 },
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border },
  pressed: { opacity: 0.85 },
  thumb: { width: 52, height: 52, borderRadius: 12, backgroundColor: '#DDE3DE' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  name: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700', flex: 1 },
  time: { ...Typography.caption, color: Colors.light.textSecondary },
  property: { ...Typography.small, color: Colors.light.primary, marginTop: 2 },
  preview: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 4 },
});
