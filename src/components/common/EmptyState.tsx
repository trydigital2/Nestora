import { StyleSheet, Text, View } from 'react-native';
import { Home } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconWrap} accessible accessibilityLabel={title}>{icon || <Home size={28} color={Colors.light.primary} />}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: Spacing.xxxl, paddingHorizontal: Spacing.xl, gap: 10 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: Radius.xl,
    backgroundColor: '#EDF2EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: { ...Typography.h3, color: Colors.light.text, textAlign: 'center' },
  message: { ...Typography.body, color: Colors.light.textSecondary, textAlign: 'center' },
  btn: { marginTop: 8, minWidth: 160 },
});
