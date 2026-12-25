import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Search, MapPin, SlidersHorizontal, X } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Input } from '@/components/ui/Input';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { PropertyCard } from '@/components/property/PropertyCard';
import { EmptyState } from '@/components/common/EmptyState';

const types = ['all', 'apartment', 'house', 'villa', 'studio', 'condo', 'townhouse'] as const;
const budgets = [
  [null, 'Any'],
  [5000, 'Under $5k'],
  [500000, 'Under $500k'],
  [900000, 'Under $900k'],
] as const;

export default function Explore() {
  const properties = useAppStore((s) => s.properties);
  const search = useAppStore((s) => s.search);
  const setSearch = useAppStore((s) => s.setSearch);
  const { query, mode, city, propertyType: type, maxPrice } = search;
  const [showFilters, setShowFilters] = useState(false);
  const [minBeds, setMinBeds] = useState(0);
  const [sort, setSort] = useState<'newest' | 'price_low' | 'price_high'>('newest');
  const hasExtraFilters = type !== 'all' || minBeds > 0 || maxPrice !== null;

  const cities = useMemo(() => ['All locations', ...Array.from(new Set(properties.filter((p) => p.status === 'approved').map((p) => p.city))).sort()], [properties]);

  const results = useMemo(() => {
    let list = properties.filter((p) => p.status === 'approved');
    if (mode !== 'all') list = list.filter((p) => p.listingType === mode);
    if (type !== 'all') list = list.filter((p) => p.propertyType === type);
    if (city !== 'All locations') list = list.filter((p) => p.city === city);
    if (minBeds > 0) list = list.filter((p) => p.bedrooms >= minBeds);
    if (maxPrice !== null) list = list.filter((p) => p.price <= maxPrice);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) => [p.title, p.city, p.state, p.address, p.propertyType, p.description].some((v) => v.toLowerCase().includes(q)));
    }
    if (sort === 'newest') list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    if (sort === 'price_low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price_high') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [properties, mode, type, city, minBeds, maxPrice, query, sort]);

  const applyMode = (m: 'all' | 'sale' | 'rent') => setSearch({ mode: m });
  const applyCity = (value: string) => setSearch({ city: value });
  const applyType = (value: (typeof types)[number]) => setSearch({ propertyType: value });
  const applyBudget = (value: number | null) => setSearch({ maxPrice: value });
  const clearFilters = () => {
    setMinBeds(0);
    setSort('newest');
    setSearch({ query: '', mode: 'all', city: 'All locations', propertyType: 'all', maxPrice: null });
  };

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>Find a place that matches your life.</Text>
        <View style={styles.searchRow}>
          <View style={{ flex: 1 }}>
            <Input
              placeholder="City, neighborhood, or keyword"
              value={query}
              onChangeText={(v) => setSearch({ query: v })}
              rightIcon={<Search size={18} color={Colors.light.textSecondary} />}
              containerStyle={{ flex: 1 }}
            />
          </View>
          <Pressable
            style={[styles.filterBtn, showFilters && styles.filterBtnActive]}
            onPress={() => setShowFilters((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={showFilters ? 'Hide filters' : 'Show filters'}
            accessibilityState={{ expanded: showFilters }}
          >
            <SlidersHorizontal size={18} color={showFilters ? '#fff' : Colors.light.primary} />
            {hasExtraFilters && !showFilters ? <View style={styles.filterDot} /> : null}
          </Pressable>
        </View>

        <View style={styles.segment}>
          {(['all', 'sale', 'rent'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => applyMode(m)}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === m }}
              style={[styles.segmentItem, mode === m && styles.segmentItemActive]}
            >
              <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>{m === 'all' ? 'All' : m === 'sale' ? 'Buy' : 'Rent'}</Text>
            </Pressable>
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityRow}>
          {cities.map((c) => (
            <Pressable
              key={c}
              onPress={() => applyCity(c)}
              accessibilityRole="button"
              accessibilityState={{ selected: city === c }}
              style={[styles.cityChip, city === c && styles.cityChipActive]}
            >
              <Text style={[styles.cityChipText, city === c && styles.cityChipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {showFilters ? (
          <View style={styles.filters}>
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Property type</Text>
              <View style={styles.chips}>
                {types.map((t) => (
                  <Pressable key={t} onPress={() => applyType(t)} accessibilityRole="button" accessibilityState={{ selected: type === t }} style={[styles.chip, type === t && styles.chipActive]}>
                    <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t === 'all' ? 'Any' : t}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Minimum bedrooms</Text>
              <View style={styles.chips}>
                {[0, 1, 2, 3, 4].map((n) => (
                  <Pressable key={n} onPress={() => setMinBeds(n)} accessibilityRole="button" accessibilityState={{ selected: minBeds === n }} style={[styles.chip, minBeds === n && styles.chipActive]}>
                    <Text style={[styles.chipText, minBeds === n && styles.chipTextActive]}>{n === 0 ? 'Any' : `${n}+`}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Max budget</Text>
              <View style={styles.chips}>
                {budgets.map(([value, label]) => (
                  <Pressable key={label} onPress={() => applyBudget(value)} accessibilityRole="button" accessibilityState={{ selected: maxPrice === value }} style={[styles.chip, maxPrice === value && styles.chipActive]}>
                    <Text style={[styles.chipText, maxPrice === value && styles.chipTextActive]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Sort by</Text>
              <View style={styles.chips}>
                {([['newest', 'Newest'], ['price_low', 'Price: low'], ['price_high', 'Price: high']] as const).map(([v, l]) => (
                  <Pressable key={v} onPress={() => setSort(v)} accessibilityRole="button" accessibilityState={{ selected: sort === v }} style={[styles.chip, sort === v && styles.chipActive]}>
                    <Text style={[styles.chipText, sort === v && styles.chipTextActive]}>{l}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Pressable style={styles.clearRow} onPress={clearFilters} accessibilityRole="button" accessibilityLabel="Clear filters">
              <X size={14} color={Colors.light.textSecondary} /><Text style={styles.clearText}>Clear filters</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.resultRow}>
          <Text style={styles.resultCount}>{results.length} properties</Text>
          <View style={styles.resultLoc}><MapPin size={14} color={Colors.light.textSecondary} /><Text style={styles.resultLocText}>{city}</Text></View>
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <PropertyCard property={item} onPress={() => router.push(`/property/${item.id}` as import('expo-router').Href)} />}
        ListEmptyComponent={<EmptyState title="No properties found" message="Try adjusting your filters or search in a different area." actionLabel="Clear filters" onAction={clearFilters} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, gap: Spacing.md },
  title: { ...Typography.h2, color: Colors.light.text },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary, marginTop: -6 },
  searchRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  filterBtn: { width: 52, height: 52, borderRadius: Radius.md, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EDF2EE' },
  filterBtnActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  filterDot: { position: 'absolute', top: 10, right: 10, width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.light.accent },
  segment: { flexDirection: 'row', backgroundColor: '#ECEFED', borderRadius: Radius.md, padding: 4 },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentItemActive: { backgroundColor: Colors.light.surface },
  segmentText: { ...Typography.small, color: Colors.light.textSecondary, fontWeight: '600' },
  segmentTextActive: { color: Colors.light.primary },
  cityRow: { gap: 8, paddingVertical: 2 },
  cityChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.border },
  cityChipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  cityChipText: { ...Typography.caption, color: Colors.light.textSecondary, fontWeight: '600' },
  cityChipTextActive: { color: '#FFFFFF' },
  filters: { backgroundColor: Colors.light.surface, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.light.border, gap: Spacing.md },
  filterBlock: { gap: 8 },
  filterLabel: { ...Typography.small, color: Colors.light.text, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: '#F3F5F2', borderWidth: 1, borderColor: '#EDF0EC' },
  chipActive: { backgroundColor: '#E6ECE8', borderColor: Colors.light.primary },
  chipText: { ...Typography.caption, color: Colors.light.textSecondary, fontWeight: '600', textTransform: 'capitalize' },
  chipTextActive: { color: Colors.light.primary },
  clearRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  clearText: { ...Typography.caption, color: Colors.light.textSecondary },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  resultCount: { ...Typography.small, fontWeight: '700', color: Colors.light.text },
  resultLoc: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  resultLocText: { ...Typography.caption, color: Colors.light.textSecondary },
  list: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: 120 },
});
