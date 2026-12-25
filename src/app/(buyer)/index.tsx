import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, MapPin, Search, SlidersHorizontal, ChevronDown } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import type { PropertyType } from '@/types';
import { PropertyCard } from '@/components/property/PropertyCard';
import { SectionHeader } from '@/components/common/SectionHeader';
import { IconBadge } from '@/components/ui/IconBadge';

const categories = ['All', 'Apartment', 'House', 'Villa', 'Studio', 'Condo', 'Townhouse'];

export default function BuyerHome() {
  const user = useAppStore((s) => s.session.user);
  const properties = useAppStore((s) => s.properties);
  const notifications = useAppStore((s) => s.notifications);
  const search = useAppStore((s) => s.search);
  const setSearch = useAppStore((s) => s.setSearch);
  const [mode, setMode] = useState<'all' | 'sale' | 'rent'>('all');
  const [category, setCategory] = useState('All');

  const unread = notifications.filter((n) => n.userId === user?.id && !n.read).length;
  const activeLocation = search.city === 'All locations' ? (user?.location || 'All locations') : search.city;

  const filtered = useMemo(() => properties.filter((p) => {
    if (mode !== 'all' && p.listingType !== mode) return false;
    if (category !== 'All' && p.propertyType.toLowerCase() !== category.toLowerCase()) return false;
    return p.status === 'approved';
  }), [properties, mode, category]);

  const featured = filtered.filter((p) => p.isFeatured);
  const recommended = filtered.filter((p) => p.isPopular).slice(0, 4);
  const recent = [...filtered].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 4);

  const openExplore = () => {
    setSearch({
      mode,
      propertyType: category === 'All' ? 'all' : (category.toLowerCase() as PropertyType),
    });
    router.push('/(buyer)/explore' as import('expo-router').Href);
  };

  const selectCategory = (value: string) => {
    setCategory(value);
    if (value === 'All') {
      setSearch({ propertyType: 'all' });
      return;
    }
    setSearch({ mode, propertyType: value.toLowerCase() as PropertyType, query: '' });
    router.push('/(buyer)/explore' as import('expo-router').Href);
  };

  return (
    <Screen scroll contentStyle={{ paddingHorizontal: 0 }}>
      <View style={styles.pad}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Good to see you</Text>
            <Text style={styles.name}>{user?.fullName?.split(' ')[0] || 'there'}</Text>
            <Pressable style={styles.locationRow} onPress={openExplore} accessibilityRole="button" accessibilityLabel={`Filter location, currently ${activeLocation}`}>
              <MapPin size={14} color={Colors.light.textSecondary} />
              <Text style={styles.location}>{activeLocation}</Text>
              <ChevronDown size={14} color={Colors.light.textSecondary} />
            </Pressable>
          </View>
          <IconBadge onPress={() => router.push('/(buyer)/notifications' as import('expo-router').Href)} accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
            <Bell size={20} color={Colors.light.primary} />
            {unread > 0 ? <View style={styles.unreadDot} /> : null}
          </IconBadge>
        </View>

        <Pressable style={styles.searchBar} onPress={openExplore}>
          <Search size={20} color={Colors.light.textSecondary} />
          <Text style={styles.searchPlaceholder}>Search location, property, keyword</Text>
          <View style={styles.filterMini}><SlidersHorizontal size={16} color={Colors.light.primary} /></View>
        </Pressable>

        <View style={styles.segment}>
          {(['all', 'sale', 'rent'] as const).map((m) => (
            <Pressable key={m} onPress={() => setMode(m)} style={[styles.segmentItem, mode === m && styles.segmentItemActive]}>
              <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>{m === 'all' ? 'All' : m === 'sale' ? 'Buy' : 'Rent'}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
        {categories.map((c) => (
          <Pressable key={c} onPress={() => selectCategory(c)} accessibilityRole="button" accessibilityState={{ selected: category === c }} style={[styles.chip, category === c && styles.chipActive]}>
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={[styles.pad, { marginTop: Spacing.xl, gap: Spacing.lg }]}>
        <SectionHeader title="Featured properties" subtitle="Handpicked places with standout character" action="See all" onAction={openExplore} />
      </View>
      <FlatList
        data={featured.length ? featured : filtered.slice(0, 3)}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.hList}
        renderItem={({ item }) => <PropertyCard property={item} compact onPress={() => router.push(`/property/${item.id}` as import('expo-router').Href)} />}
      />

      <View style={[styles.pad, { marginTop: Spacing.xl, gap: Spacing.lg }]}>
        <SectionHeader title="Recommended for you" subtitle="Based on popular picks in your area" />
        <View style={styles.gridGap}>
          {recommended.map((p) => <PropertyCard key={p.id} property={p} onPress={() => router.push(`/property/${p.id}` as import('expo-router').Href)} />)}
        </View>

        <SectionHeader title="Recently added" subtitle="Fresh listings on Nestora" action="Explore" onAction={openExplore} />
        <View style={styles.gridGap}>
          {recent.map((p) => <PropertyCard key={`r-${p.id}`} property={p} onPress={() => router.push(`/property/${p.id}` as import('expo-router').Href)} />)}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: Spacing.xl },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: Spacing.sm, marginBottom: Spacing.xl },
  greeting: { ...Typography.body, color: Colors.light.textSecondary },
  name: { ...Typography.h2, color: Colors.light.text, marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  location: { ...Typography.small, color: Colors.light.textSecondary },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.border, borderRadius: Radius.lg, paddingHorizontal: Spacing.lg, minHeight: 54 },
  searchPlaceholder: { flex: 1, ...Typography.body, color: Colors.light.textSecondary },
  filterMini: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', backgroundColor: '#ECEFED', borderRadius: Radius.md, padding: 4, marginTop: Spacing.lg },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentItemActive: { backgroundColor: Colors.light.surface },
  segmentText: { ...Typography.small, color: Colors.light.textSecondary, fontWeight: '600' },
  segmentTextActive: { color: Colors.light.primary },
  catRow: { paddingHorizontal: Spacing.xl, gap: 10, paddingVertical: 4 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radius.pill, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.border },
  chipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  chipText: { ...Typography.small, color: Colors.light.text, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  hList: { paddingHorizontal: Spacing.xl, gap: Spacing.lg },
  gridGap: { gap: Spacing.lg },
  unreadDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.light.danger },
});
