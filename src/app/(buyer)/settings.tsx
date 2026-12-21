import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Bell, Bookmark, Mail, RotateCcw } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import type { AppPreferences } from '@/types';

const options: { key: keyof AppPreferences; label: string; description: string; icon: React.ReactNode }[] = [
  { key: 'pushNotifications', label: 'Push notifications', description: 'Alerts for inquiries and visit updates.', icon: <Bell size={18} color={Colors.light.primary} /> },
  { key: 'emailUpdates', label: 'Email updates', description: 'Weekly summaries of new listings.', icon: <Mail size={18} color={Colors.light.primary} /> },
  { key: 'favoriteAlerts', label: 'Saved home alerts', description: 'Updates when saved homes change price.', icon: <Bookmark size={18} color={Colors.light.primary} /> },
];

export default function Settings() {
  const preferences = useAppStore((s) => s.preferences);
  const setPreference = useAppStore((s) => s.setPreference);
  const resetDemoData = useAppStore((s) => s.resetDemoData);

  const reset = () => {
    Alert.alert('Reset demo data', 'This restores the sample listings, messages, and notifications.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: resetDemoData },
    ]);
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.group}>
        <Text style={styles.groupTitle}>Preferences</Text>
        {options.map((option, index) => (
          <View key={option.key} style={[styles.row, index === options.length - 1 && styles.rowLast]}>
            <View style={styles.icon}>{option.icon}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{option.label}</Text>
              <Text style={styles.rowDescription}>{option.description}</Text>
            </View>
            <Switch
              value={preferences[option.key]}
              onValueChange={(value) => setPreference(option.key, value)}
              accessibilityLabel={option.label}
              trackColor={{ false: '#D9DED9', true: Colors.light.secondary }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </View>
      <View style={styles.group}>
        <Text style={styles.groupTitle}>Demo data</Text>
        <Pressable style={styles.resetRow} accessibilityRole="button" accessibilityLabel="Reset demo data" onPress={reset}>
          <RotateCcw size={18} color={Colors.light.danger} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowLabel, { color: Colors.light.danger }]}>Reset demo data</Text>
            <Text style={styles.rowDescription}>Restore all sample properties, visits, and messages.</Text>
          </View>
        </Pressable>
      </View>
      <Text style={styles.version}>Nestora v1.0.0 · Demo build</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...Typography.h2, color: Colors.light.text, marginTop: Spacing.sm, marginBottom: Spacing.lg },
  group: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, overflow: 'hidden', marginBottom: Spacing.lg },
  groupTitle: { ...Typography.caption, color: Colors.light.textSecondary, textTransform: 'uppercase', paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: '#F0F2EF' },
  rowLast: { borderBottomWidth: 0 },
  icon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F3F6F4', alignItems: 'center', justifyContent: 'center' },
  rowLabel: { ...Typography.bodyMedium, color: Colors.light.text },
  rowDescription: { ...Typography.caption, color: Colors.light.textSecondary, marginTop: 2 },
  resetRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg },
  version: { ...Typography.caption, color: Colors.light.textSecondary, textAlign: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xl },
});
