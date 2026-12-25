import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ChevronRight, Heart, CalendarDays, Settings, Bell, HelpCircle, LogOut, Building2, MessageSquare, Pencil } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { EditProfileModal } from '@/components/common/EditProfileModal';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { initials } from '@/utils/format';

export default function BuyerProfile() {
  const user = useAppStore((s) => s.session.user);
  const signOut = useAppStore((s) => s.signOut);
  const [editOpen, setEditOpen] = useState(false);

  const logout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => { signOut(); router.replace('/(auth)/welcome' as import('expo-router').Href); } },
    ]);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>{user?.avatarUrl ? <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} /> : <Text style={styles.avatarText}>{initials(user?.fullName || 'N')}</Text>}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.fullName || 'Guest'}</Text>
          <Text style={styles.email}>{user?.email || 'Sign in to personalize Nestora'}</Text>
          <View style={styles.rolePill}><Text style={styles.roleText}>{user?.role || 'buyer'}</Text></View>
        </View>
        {user ? (
          <Pressable style={styles.editBtn} accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => setEditOpen(true)}>
            <Pencil size={16} color={Colors.light.primary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.group}>
        <Row icon={<Heart size={18} color={Colors.light.primary} />} label="Saved homes" onPress={() => router.push('/(buyer)/favorites' as import('expo-router').Href)} />
        <Row icon={<CalendarDays size={18} color={Colors.light.primary} />} label="My visits" onPress={() => router.push('/(buyer)/appointments' as import('expo-router').Href)} />
        <Row icon={<Bell size={18} color={Colors.light.primary} />} label="Notifications" onPress={() => router.push('/(buyer)/notifications' as import('expo-router').Href)} />
        <Row icon={<MessageSquare size={18} color={Colors.light.primary} />} label="Messages" onPress={() => router.push('/(buyer)/messages' as import('expo-router').Href)} />
      </View>

      <View style={styles.group}>
        <Row icon={<Settings size={18} color={Colors.light.primary} />} label="Settings" onPress={() => router.push('/(buyer)/settings' as import('expo-router').Href)} />
        <Row icon={<HelpCircle size={18} color={Colors.light.primary} />} label="Help & support" onPress={() => Alert.alert('Help & support', 'Contact support@nestora.app (demo).')} />
        <Row icon={<Building2 size={18} color={Colors.light.primary} />} label="Switch to agent demo" onPress={() => { useAppStore.getState().signInDemo('agent'); router.replace('/(agent)' as import('expo-router').Href); }} />
      </View>

      <Pressable style={styles.logout} onPress={logout} accessibilityRole="button" accessibilityLabel="Sign out">
        <LogOut size={18} color={Colors.light.danger} />
        <Text style={styles.logoutText}>Sign out</Text>
      </Pressable>
      <Text style={styles.version}>Nestora v1.0.0 · Demo build</Text>
      <EditProfileModal visible={editOpen} user={user} onClose={() => setEditOpen(false)} />
    </Screen>
  );
}

function Row({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowLabel}>{label}</Text>
      <ChevronRight size={18} color={Colors.light.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: Spacing.sm, marginBottom: Spacing.lg },
  title: { ...Typography.h2, color: Colors.light.text },
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, backgroundColor: Colors.light.surface, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, marginBottom: Spacing.xl },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#E6ECE8', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  avatarText: { ...Typography.h3, color: Colors.light.primary },
  name: { ...Typography.h3, color: Colors.light.text },
  email: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 2 },
  rolePill: { alignSelf: 'flex-start', marginTop: 8, backgroundColor: '#EDF2EE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill },
  roleText: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700', textTransform: 'capitalize' },
  editBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  group: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, marginBottom: Spacing.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: 14, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#F0F2EF' },
  rowIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F3F6F4', alignItems: 'center', justifyContent: 'center' },
  rowLabel: { ...Typography.body, color: Colors.light.text, flex: 1 },
  logout: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 4 },
  logoutText: { ...Typography.body, color: Colors.light.danger, fontWeight: '600' },
  version: { ...Typography.caption, color: Colors.light.textSecondary, textAlign: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xl },
});
