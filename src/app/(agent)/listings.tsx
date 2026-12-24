import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Plus, Trash2, Pencil } from 'lucide-react-native';
import { Image } from 'expo-image';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatPrice } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';

type ListingFilter = 'all' | 'approved' | 'pending' | 'rejected';
const filters: ListingFilter[] = ['all', 'approved', 'pending', 'rejected'];

export default function AgentListings() {
  const user = useAppStore((s) => s.session.user);
  const allProperties = useAppStore((s) => s.properties);
  const deleteProperty = useAppStore((s) => s.deleteProperty);
  const [filter, setFilter] = useState<ListingFilter>('all');

  const properties = useMemo(() => {
    const owned = allProperties.filter((p) => p.agentId === user?.id);
    return filter === 'all' ? owned : owned.filter((p) => p.status === filter);
  }, [allProperties, user?.id, filter]);
  const addListing = () => router.push('/(agent)/listing-editor' as import('expo-router').Href);
  const editListing = (id: string) => router.push({ pathname: '/(agent)/listing-editor', params: { id } });

  const confirmDelete = (id: string) => {
    Alert.alert('Delete listing', 'This will remove the listing from the demo data.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteProperty(id) },
    ]);
  };

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My listings</Text>
          <Text style={styles.subtitle}>Create and manage your properties.</Text>
        </View>
        <Pressable style={styles.addBtn} onPress={addListing} accessibilityRole="button" accessibilityLabel="Add listing"><Plus size={20} color="#fff" /></Pressable>
      </View>
      <View style={styles.segmentWrap}>
        <View style={styles.segment}>
          {filters.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === item }}
              style={[styles.seg, filter === item && styles.segActive]}
            >
              <Text style={[styles.segText, filter === item && styles.segTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No listings yet" message="Create your first property listing to start receiving inquiries." actionLabel="Add listing" onAction={addListing} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.coverImage }} style={styles.image} />
            <View style={styles.body}>
              <View style={styles.row}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={[styles.status, item.status === 'approved' ? styles.statusOk : item.status === 'rejected' ? styles.statusRejected : styles.statusPending]}>{item.status}</Text>
              </View>
              <Text style={styles.price}>{formatPrice(item.price, item.listingType, item.currency)}</Text>
              <Text style={styles.meta}>{item.city}, {item.state} · {item.bedrooms} bd · {item.areaSqft} sqft</Text>
              <View style={styles.actions}>
                <Pressable style={styles.actionBtn} accessibilityRole="button" accessibilityLabel={`View ${item.title}`} onPress={() => router.push(`/property/${item.id}` as import('expo-router').Href)}><Text style={styles.actionText}>View</Text></Pressable>
                <Pressable style={styles.actionBtn} accessibilityRole="button" accessibilityLabel={`Edit ${item.title}`} onPress={() => editListing(item.id)}><Pencil size={14} color={Colors.light.primary} /><Text style={styles.actionText}>Edit</Text></Pressable>
                <Pressable style={styles.actionBtn} accessibilityRole="button" accessibilityLabel={`Delete ${item.title}`} onPress={() => confirmDelete(item.id)}><Trash2 size={14} color={Colors.light.danger} /><Text style={[styles.actionText, { color: Colors.light.danger }]}>Delete</Text></Pressable>
              </View>
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary, marginTop: 2 },
  addBtn: { width: 46, height: 46, borderRadius: 14, backgroundColor: Colors.light.primary, alignItems: 'center', justifyContent: 'center' },
  segmentWrap: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.sm },
  segment: { flexDirection: 'row', backgroundColor: '#ECEFED', borderRadius: Radius.md, padding: 4 },
  seg: { flex: 1, minHeight: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segActive: { backgroundColor: Colors.light.surface },
  segText: { ...Typography.caption, color: Colors.light.textSecondary, fontWeight: '700', textTransform: 'capitalize' },
  segTextActive: { color: Colors.light.primary },
  list: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: 120 },
  card: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border, overflow: 'hidden' },
  image: { width: '100%', height: 160, backgroundColor: '#DDE3DE' },
  body: { padding: Spacing.lg, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'center' },
  cardTitle: { ...Typography.h3, color: Colors.light.text, flex: 1 },
  status: { ...Typography.caption, fontWeight: '700', textTransform: 'capitalize' },
  statusOk: { color: '#4F8A6A' },
  statusPending: { color: '#B8892E' },
  statusRejected: { color: Colors.light.danger },
  price: { ...Typography.bodyMedium, color: Colors.light.primary, fontWeight: '700' },
  meta: { ...Typography.small, color: Colors.light.textSecondary },
  actions: { flexDirection: 'row', gap: 16, marginTop: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { ...Typography.small, color: Colors.light.primary, fontWeight: '600' },
});
