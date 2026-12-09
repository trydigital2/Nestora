import { StyleSheet, View, type ViewProps } from 'react-native';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#ECEFEC',
    ...Shadow.card,
  },
});
