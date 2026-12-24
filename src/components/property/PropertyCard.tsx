import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bath, BedDouble, Heart, MapPin, Maximize } from 'lucide-react-native';
import { Colors, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import type { Property } from '@/types';
import { formatPrice } from '@/utils/format';
import { useAppStore } from '@/store/useAppStore';

interface Props {
  property: Property;
  onPress?: () => void;
  compact?: boolean;
}

export function PropertyCard({ property, onPress, compact }: Props) {
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const liked = favorites.includes(property.id);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${formatPrice(property.price, property.listingType, property.currency)}, ${property.city}`}
      style={({ pressed }) => [styles.card, compact && styles.cardCompact, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: property.coverImage }} style={styles.image} contentFit="cover" transition={200} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>For {property.listingType === 'sale' ? 'Sale' : 'Rent'}</Text>
        </View>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            toggleFavorite(property.id);
          }}
          hitSlop={8}
          style={styles.favBtn}
          accessibilityRole="button"
          accessibilityLabel={liked ? 'Remove from saved homes' : 'Save home'}
          accessibilityState={{ selected: liked }}
        >
          <Heart size={18} color={liked ? '#D96C6C' : Colors.light.primary} fill={liked ? '#D96C6C' : 'transparent'} />
        </Pressable>
      </View>
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.price}>{formatPrice(property.price, property.listingType, property.currency)}</Text>
          {property.isFeatured ? <Text style={styles.featured}>Featured</Text> : null}
        </View>
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>
        <View style={styles.locationRow}>
          <MapPin size={14} color={Colors.light.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>{property.city}, {property.state}</Text>
        </View>
        <View style={styles.metaRow}>
          <Meta icon={<BedDouble size={14} color={Colors.light.textSecondary} />} label={`${property.bedrooms} bd`} />
          <Meta icon={<Bath size={14} color={Colors.light.textSecondary} />} label={`${property.bathrooms} ba`} />
          <Meta icon={<Maximize size={14} color={Colors.light.textSecondary} />} label={`${property.areaSqft.toLocaleString()} sqft`} />
        </View>
      </View>
    </Pressable>
  );
}

function Meta({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <View style={styles.meta}>
      {icon}
      <Text style={styles.metaText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECEFEC',
    ...Shadow.card,
  },
  cardCompact: { width: 280 },
  pressed: { opacity: 0.96 },
  imageWrap: { height: 190, backgroundColor: '#DDE3DE' },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    left: 12,
    top: 12,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  badgeText: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700' },
  favBtn: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: Spacing.lg, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: Colors.light.primary },
  featured: { ...Typography.caption, color: Colors.light.accent, fontWeight: '700' },
  title: { ...Typography.h3, color: Colors.light.text },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: { ...Typography.small, color: Colors.light.textSecondary, flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { ...Typography.caption, color: Colors.light.textSecondary },
});
