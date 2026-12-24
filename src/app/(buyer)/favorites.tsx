import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Heart } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { PropertyCard } from '@/components/property/PropertyCard';
import { EmptyState } from '@/components/common/EmptyState';

export default function Favorites() {
  const properties = useAppStore((s) => s.properties);
  const favorites = useAppStore((s) => s.favorites);
  const saved = properties.filter((p) => p.status === 'approved' && favorites.includes(p.id));

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved homes</Text>
        <Text style={styles.subtitle}>
          {saved.length ? `${saved.length} saved home${saved.length === 1 ? '' : 's'}` : "Properties you've kept close."}
        </Text>
      </View>
      <FlatList
        data={saved}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <PropertyCard property={item} onPress={() => router.push(`/property/${item.id}` as import('expo-router').Href)} />}
        ListEmptyComponent={<EmptyState icon={<Heart size={28} color={Colors.light.primary} />} title="No saved properties yet" message="Tap the heart on any home to keep it here for later." actionLabel="Explore homes" onAction={() => router.push('/(buyer)/explore' as import('expo-router').Href)} />}
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md, gap: 4 },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary },
  list: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: 120 },
});
