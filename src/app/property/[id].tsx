import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Alert, Dimensions, Linking, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Heart, Share2, MapPin, BedDouble, Bath, Maximize, Phone, MessageCircle, CalendarDays, CheckCircle2, ExternalLink } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatPrice } from '@/utils/format';
import { Button } from '@/components/ui/Button';
import { PropertyCard } from '@/components/property/PropertyCard';
import { VisitScheduleModal } from '@/components/property/VisitScheduleModal';

const { width } = Dimensions.get('window');

export default function PropertyDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const property = useAppStore((s) => s.properties.find((p) => p.id === id));
  const properties = useAppStore((s) => s.properties);
  const favorites = useAppStore((s) => s.favorites);
  const inquiries = useAppStore((s) => s.inquiries);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const addInquiry = useAppStore((s) => s.addInquiry);
  const addAppointment = useAppStore((s) => s.addAppointment);
  const user = useAppStore((s) => s.session.user);
  const [activeImage, setActiveImage] = useState(0);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const similar = useMemo(
    () => properties.filter((p) => p.status === 'approved' && p.id !== id && (p.city === property?.city || p.propertyType === property?.propertyType)).slice(0, 3),
    [properties, id, property],
  );

  if (!property) {
    return <SafeAreaView style={styles.safe}><View style={styles.missing}><Text style={styles.missingText}>Property not found.</Text><Button label="Go back" onPress={() => router.back()} /></View></SafeAreaView>;
  }
  const liked = favorites.includes(property.id);

  const onShare = async () => {
    try { await Share.share({ message: `${property.title} in ${property.city} - ${formatPrice(property.price, property.listingType, property.currency)} | Nestora` }); } catch {}
  };

  const onInquiry = () => {
    if (!user) { router.push('/(auth)/login' as import('expo-router').Href); return; }
    if (user.role !== 'buyer') {
      Alert.alert('Buyer account required', 'Switch to a buyer demo account to message agents.');
      return;
    }
    const existing = inquiries.find((i) => i.propertyId === property.id && i.buyerId === user.id);
    if (existing) {
      router.push({ pathname: '/conversation/[id]', params: { id: existing.id } });
      return;
    }
    const inquiry = addInquiry({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyImage: property.coverImage,
      buyerId: user.id,
      buyerName: user.fullName,
      buyerEmail: user.email,
      agentId: property.agentId,
      agentName: property.agentName,
      message: `Hi, I'm interested in "${property.title}". Please share more details.`,
    });
    router.push({ pathname: '/conversation/[id]', params: { id: inquiry.id } });
  };

  const onSchedule = () => {
    if (!user) { router.push('/(auth)/login' as import('expo-router').Href); return; }
    if (user.role !== 'buyer') {
      Alert.alert('Buyer account required', 'Switch to a buyer demo account to schedule visits.');
      return;
    }
    setScheduleOpen(true);
  };

  const confirmSchedule = (scheduledAt: string, note: string) => {
    if (!user) return;
    addAppointment({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyImage: property.coverImage,
      propertyAddress: `${property.address}, ${property.city}`,
      buyerId: user.id,
      buyerName: user.fullName,
      agentId: property.agentId,
      agentName: property.agentName,
      scheduledAt,
      note: note || 'Property tour request from app.',
    });
    setScheduleOpen(false);
    Alert.alert('Visit requested', 'Your visit request was created. See it in the Visits tab.');
    router.push('/(buyer)/appointments' as import('expo-router').Href);
  };

  const onCallAgent = async () => {
    if (!property.agentPhone) {
      Alert.alert('Call agent', 'No phone number is available for this agent.');
      return;
    }
    const url = `tel:${property.agentPhone.replace(/[^\d+]/g, '')}`;
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('Call agent', property.agentPhone);
      return;
    }
    await Linking.openURL(url);
  };

  const onOpenMaps = async () => {
    const query = encodeURIComponent(`${property.address}, ${property.city}, ${property.state}`);
    const coords = `${property.latitude},${property.longitude}`;
    const url = Platform.OS === 'ios'
      ? `https://maps.apple.com/?ll=${coords}&q=${query}`
      : `https://www.google.com/maps/search/?api=1&query=${coords}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Location', `${property.address}, ${property.city}, ${property.state}`);
    }
  };

  return (
    <View style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.gallery}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setActiveImage(Math.round(e.nativeEvent.contentOffset.x / width))}>
            {property.images.map((img) => (
              <Image key={img} source={{ uri: img }} style={styles.heroImage} contentFit="cover" transition={200} />
            ))}
          </ScrollView>
          <SafeAreaView edges={['top']} style={styles.galleryTop}>
            <Pressable style={styles.roundBtn} accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}><ArrowLeft size={20} color={Colors.light.primary} /></Pressable>
            <View style={styles.galleryActions}>
              <Pressable style={styles.roundBtn} accessibilityRole="button" accessibilityLabel="Share property" onPress={onShare}><Share2 size={18} color={Colors.light.primary} /></Pressable>
              <Pressable
                style={styles.roundBtn}
                accessibilityRole="button"
                accessibilityLabel={liked ? 'Remove from saved homes' : 'Save home'}
                accessibilityState={{ selected: liked }}
                onPress={() => toggleFavorite(property.id)}
              >
                <Heart size={18} color={liked ? '#D96C6C' : Colors.light.primary} fill={liked ? '#D96C6C' : 'transparent'} />
              </Pressable>
            </View>
          </SafeAreaView>
          <View style={styles.dots}>
            {property.images.map((img, i) => <View key={img} style={[styles.dot, i === activeImage && styles.dotActive]} />)}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <View style={styles.typeBadge}><Text style={styles.typeBadgeText}>For {property.listingType === 'sale' ? 'Sale' : 'Rent'}</Text></View>
            <Text style={styles.typeText}>{property.propertyType}</Text>
            <Text style={styles.typeDot}>·</Text>
            <Text style={styles.typeText}>{property.furnishing.replace('-', ' ')}</Text>
          </View>
          <Text style={styles.price}>{formatPrice(property.price, property.listingType, property.currency)}</Text>
          <Text style={styles.title}>{property.title}</Text>
          <View style={styles.locationRow}><MapPin size={15} color={Colors.light.textSecondary} /><Text style={styles.location}>{property.address}, {property.city}, {property.state}</Text></View>

          <View style={styles.statsRow}>
            <Stat icon={<BedDouble size={18} color={Colors.light.primary} />} value={`${property.bedrooms}`} label="Bedrooms" />
            <Stat icon={<Bath size={18} color={Colors.light.primary} />} value={`${property.bathrooms}`} label="Bathrooms" />
            <Stat icon={<Maximize size={18} color={Colors.light.primary} />} value={`${property.areaSqft.toLocaleString()}`} label="Sq Ft" />
          </View>

          <Section title="Description"><Text style={styles.desc}>{property.description}</Text></Section>

          <Section title="Amenities">
            <View style={styles.chips}>
              {property.amenities.map((a) => (
                <View key={a} style={styles.chip}><CheckCircle2 size={14} color={Colors.light.primary} /><Text style={styles.chipText}>{a}</Text></View>
              ))}
            </View>
          </Section>

          {property.features.length ? (
            <Section title="Highlights">
              <View style={styles.chips}>
                {property.features.map((f) => (
                  <View key={f} style={styles.chip}><Text style={styles.chipText}>{f}</Text></View>
                ))}
              </View>
            </Section>
          ) : null}

          <Section title="Location">
            <Pressable style={styles.mapPlaceholder} accessibilityRole="button" accessibilityLabel={`Open ${property.address} in maps`} onPress={onOpenMaps}>
              <MapPin size={24} color={Colors.light.primary} />
              <Text style={styles.mapTitle}>{property.address}, {property.city}, {property.state}</Text>
              <Text style={styles.mapSub}>Coordinates: {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}</Text>
              <View style={styles.mapBtn}>
                <Text style={styles.mapBtnText}>Open in Maps</Text>
                <ExternalLink size={14} color={Colors.light.primary} />
              </View>
            </Pressable>
          </Section>

          <Section title="Listed by">
            <View style={styles.agentCard}>
              <Image source={{ uri: property.agentAvatar }} style={styles.agentAvatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.agentName}>{property.agentName}</Text>
                <Text style={styles.agentRole}>Property Agent</Text>
              </View>
              <Pressable style={styles.agentAction} accessibilityRole="button" accessibilityLabel={`Call ${property.agentName}`} onPress={onCallAgent}>
                <Phone size={18} color={Colors.light.primary} />
              </Pressable>
              <Pressable style={styles.agentAction} accessibilityRole="button" accessibilityLabel={`Message ${property.agentName}`} onPress={onInquiry}>
                <MessageCircle size={18} color={Colors.light.primary} />
              </Pressable>
            </View>
          </Section>

          {similar.length ? (
            <Section title="Similar properties">
              <View style={{ gap: Spacing.lg }}>
                {similar.map((p) => <PropertyCard key={p.id} property={p} onPress={() => router.push(`/property/${p.id}` as import('expo-router').Href)} />)}
              </View>
            </Section>
          ) : null}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.ctaBar}>
        <Pressable style={styles.msgBtn} accessibilityRole="button" accessibilityLabel={`Message ${property.agentName}`} onPress={onInquiry}><MessageCircle size={20} color={Colors.light.primary} /></Pressable>
        <Button label="Schedule a visit" onPress={onSchedule} icon={<CalendarDays size={18} color="#fff" />} style={{ flex: 1 }} />
      </SafeAreaView>

      <VisitScheduleModal
        visible={scheduleOpen}
        propertyTitle={property.title}
        onClose={() => setScheduleOpen(false)}
        onConfirm={confirmSchedule}
      />
    </View>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return <View style={styles.stat}><View style={styles.statIcon}>{icon}</View><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  missingText: { ...Typography.body, color: Colors.light.textSecondary },
  gallery: { height: 360, backgroundColor: '#DDE3DE' },
  heroImage: { width, height: 360 },
  galleryTop: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, flexDirection: 'row', justifyContent: 'space-between' },
  galleryActions: { flexDirection: 'row', gap: 10 },
  roundBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 16, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.55)' },
  dotActive: { width: 20, backgroundColor: '#fff' },
  body: { padding: Spacing.xl, gap: 10 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  typeBadge: { backgroundColor: '#EAF0EC', paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.pill },
  typeBadgeText: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700' },
  typeText: { ...Typography.caption, color: Colors.light.textSecondary, textTransform: 'capitalize' },
  typeDot: { ...Typography.caption, color: Colors.light.textSecondary },
  price: { fontSize: 30, lineHeight: 36, fontWeight: '700', color: Colors.light.primary, marginTop: 4 },
  title: { ...Typography.h2, color: Colors.light.text },
  locationRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  location: { ...Typography.body, color: Colors.light.textSecondary, flex: 1 },
  statsRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  stat: { flex: 1, backgroundColor: Colors.light.surface, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.light.border },
  statIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  statValue: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700' },
  statLabel: { ...Typography.caption, color: Colors.light.textSecondary },
  section: { marginTop: Spacing.lg, gap: Spacing.md },
  sectionTitle: { ...Typography.h3, color: Colors.light.text },
  desc: { ...Typography.body, color: Colors.light.textSecondary, lineHeight: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.light.surface, paddingHorizontal: 12, paddingVertical: 10, borderRadius: Radius.pill, borderWidth: 1, borderColor: Colors.light.border },
  chipText: { ...Typography.small, color: Colors.light.text },
  mapPlaceholder: { backgroundColor: '#EDF2EE', borderRadius: Radius.lg, padding: Spacing.xl, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#DCE7E0' },
  mapTitle: { ...Typography.bodyMedium, color: Colors.light.text, textAlign: 'center' },
  mapSub: { ...Typography.caption, color: Colors.light.textSecondary, textAlign: 'center' },
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: '#DCE7E0' },
  mapBtnText: { ...Typography.caption, color: Colors.light.primary, fontWeight: '700' },
  agentCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.light.surface, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.light.border },
  agentAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#DDE3DE' },
  agentName: { ...Typography.bodyMedium, color: Colors.light.text, fontWeight: '700' },
  agentRole: { ...Typography.caption, color: Colors.light.textSecondary },
  agentAction: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  ctaBar: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(248,248,245,0.96)', borderTopWidth: 1, borderTopColor: Colors.light.border, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, flexDirection: 'row', gap: Spacing.md },
  msgBtn: { width: 52, height: 52, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.light.border, backgroundColor: Colors.light.surface, alignItems: 'center', justifyContent: 'center' },
});
