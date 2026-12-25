import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ArrowLeft, Send } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatDateTime, initials } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';

export default function Conversation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const inquiry = useAppStore((s) => s.inquiries.find((i) => i.id === id));
  const messages = useAppStore((s) => s.messages);
  const user = useAppStore((s) => s.session.user);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const updateInquiryStatus = useAppStore((s) => s.updateInquiryStatus);
  const [draft, setDraft] = useState('');
  const threadRef = useRef<FlatList>(null);

  const thread = useMemo(() => messages.filter((m) => m.inquiryId === id).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [messages, id]);
  const otherName = user?.role === 'agent' ? inquiry?.buyerName : inquiry?.agentName;

  const send = () => {
    if (!draft.trim()) return;
    sendMessage(id, draft);
    setDraft('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}>
            <ArrowLeft size={20} color={Colors.light.primary} />
          </Pressable>
          <Pressable
            style={styles.headerInfo}
            disabled={!inquiry}
            accessibilityRole="button"
            accessibilityLabel={inquiry ? `View ${inquiry.propertyTitle}` : 'Conversation'}
            onPress={() => inquiry && router.push(`/property/${inquiry.propertyId}` as import('expo-router').Href)}
          >
            <Image source={{ uri: inquiry?.propertyImage }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>{inquiry?.propertyTitle || 'Conversation'}</Text>
              <Text style={styles.subtitle}>{otherName || 'Nestora'}</Text>
            </View>
          </Pressable>
          {inquiry && user?.role === 'agent' && user.id === inquiry.agentId ? (
            <Pressable
              style={styles.statusBtn}
              accessibilityRole="button"
              accessibilityLabel={inquiry.status === 'closed' ? 'Reopen inquiry' : 'Close inquiry'}
              onPress={() => updateInquiryStatus(inquiry.id, inquiry.status === 'closed' ? 'responded' : 'closed')}
            >
              <Text style={styles.statusBtnText}>{inquiry.status === 'closed' ? 'Reopen' : 'Close'}</Text>
            </Pressable>
          ) : null}
        </View>
        {!inquiry ? (
          <EmptyState title="Conversation not found" message="This inquiry is no longer available." />
        ) : (
          <FlatList
            ref={threadRef}
            data={thread}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.thread}
            onContentSizeChange={() => threadRef.current?.scrollToEnd({ animated: true })}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<EmptyState title="No messages yet" message="Send a message to start the conversation." />}
            renderItem={({ item }) => {
              const mine = item.senderId === user?.id;
              return (
                <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                  {!mine ? <View style={styles.avatar}><Text style={styles.avatarText}>{initials(item.senderName)}</Text></View> : null}
                  <View style={[styles.bubbleBody, mine ? styles.bubbleBodyMine : null]}>
                    <Text style={styles.bubbleName}>{mine ? 'You' : item.senderName}</Text>
                    <Text style={[styles.bubbleText, mine ? styles.bubbleTextMine : null]}>{item.text}</Text>
                    <Text style={[styles.bubbleTime, mine ? styles.bubbleTimeMine : null]}>{formatDateTime(item.createdAt)}</Text>
                  </View>
                </View>
              );
            }}
          />
        )}
        {inquiry ? (
          inquiry.status === 'closed' ? (
            <View style={styles.closedBar}>
              <Text style={styles.closedText}>This inquiry is closed.</Text>
            </View>
          ) : (
            <View style={styles.composer}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Write a message..."
                placeholderTextColor={Colors.light.textSecondary}
                accessibilityLabel="Message text"
                multiline
                maxLength={800}
                style={styles.input}
              />
              <Pressable
                onPress={send}
                disabled={!draft.trim()}
                accessibilityRole="button"
                accessibilityLabel="Send message"
                accessibilityState={{ disabled: !draft.trim() }}
                style={({ pressed }) => [styles.send, !draft.trim() && styles.sendDisabled, pressed && draft.trim() && styles.pressed]}
              >
                <Send size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          )
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.light.border, backgroundColor: Colors.light.surface },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  thumb: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#DDE3DE' },
  title: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700' },
  subtitle: { ...Typography.caption, color: Colors.light.textSecondary, marginTop: 2 },
  statusBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.pill, backgroundColor: '#EDF2EE' },
  statusBtnText: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700' },
  thread: { padding: Spacing.xl, gap: Spacing.md, flexGrow: 1 },
  bubble: { flexDirection: 'row', gap: Spacing.sm, maxWidth: '85%' },
  bubbleMine: { alignSelf: 'flex-end' },
  bubbleTheirs: { alignSelf: 'flex-start' },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#E7ECE8', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-end' },
  avatarText: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700' },
  bubbleBody: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, paddingHorizontal: Spacing.md, paddingVertical: 10, gap: 4 },
  bubbleBodyMine: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  bubbleName: { ...Typography.caption, color: Colors.light.textSecondary },
  bubbleText: { ...Typography.body, color: Colors.light.text },
  bubbleTextMine: { color: '#FFFFFF' },
  bubbleTime: { ...Typography.caption, color: Colors.light.textSecondary, fontSize: 11 },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.7)' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm, padding: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.light.border, backgroundColor: Colors.light.surface },
  input: { flex: 1, maxHeight: 100, minHeight: 44, borderWidth: 1, borderColor: Colors.light.border, borderRadius: Radius.md, backgroundColor: Colors.light.background, paddingHorizontal: Spacing.md, paddingVertical: 12, ...Typography.body, color: Colors.light.text },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.light.primary, alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  closedBar: { padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.light.border, backgroundColor: Colors.light.surface, alignItems: 'center' },
  closedText: { ...Typography.small, color: Colors.light.textSecondary },
});
