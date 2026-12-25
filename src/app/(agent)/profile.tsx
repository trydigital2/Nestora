import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { LogOut, Building2, UserCircle2, Pencil } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { EditProfileModal } from '@/components/common/EditProfileModal';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { initials } from '@/utils/format';

export default function AgentProfile() {
  const user = useAppStore((s) => s.session.user);
  const signOut = useAppStore((s) => s.signOut);
  const [editOpen, setEditOpen] = useState(false);
  return (
    <Screen scroll>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initials(user?.fullName || 'A')}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.fullName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.company}>{user?.company || 'Nestora Agent'}</Text>
        </View>
        {user ? (
          <Pressable style={styles.editBtn} accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => setEditOpen(true)}>
            <Pencil size={16} color={Colors.light.primary} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.group}>
        <Pressable style={styles.row} accessibilityRole="button" onPress={() => { useAppStore.getState().signInDemo('buyer'); router.replace('/(buyer)' as import('expo-router').Href); }}><Building2 size={18} color={Colors.light.primary} /><Text style={styles.rowText}>Switch to buyer demo</Text></Pressable>
        <Pressable style={styles.row} accessibilityRole="button" onPress={() => { useAppStore.getState().signInDemo('admin'); router.replace('/(admin)' as import('expo-router').Href); }}><UserCircle2 size={18} color={Colors.light.primary} /><Text style={styles.rowText}>Switch to admin demo</Text></Pressable>
      </View>
      <Pressable style={styles.logout} accessibilityRole="button" accessibilityLabel="Sign out" onPress={() => Alert.alert('Sign out', 'Sign out of Nestora?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => { signOut(); router.replace('/(auth)/welcome' as import('expo-router').Href); } }])}>
        <LogOut size={18} color={Colors.light.danger} /><Text style={styles.logoutText}>Sign out</Text>
      </Pressable>
      <EditProfileModal visible={editOpen} user={user} onClose={() => setEditOpen(false)} />
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { ...Typography.h2, color: Colors.light.text, marginTop: Spacing.sm, marginBottom: Spacing.lg },
  card: { flexDirection: 'row', gap: Spacing.lg, alignItems: 'center', backgroundColor: Colors.light.surface, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, marginBottom: Spacing.xl },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#E6ECE8', alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...Typography.h3, color: Colors.light.primary },
  name: { ...Typography.h3, color: Colors.light.text },
  email: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 2 },
  company: { ...Typography.caption, color: Colors.light.primary, marginTop: 6, fontWeight: '700' },
  editBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  group: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: '#F0F2EF' },
  rowText: { ...Typography.body, color: Colors.light.text },
  logout: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 18, paddingHorizontal: 4, marginTop: Spacing.md },
  logoutText: { ...Typography.body, color: Colors.light.danger, fontWeight: '600' },
});
