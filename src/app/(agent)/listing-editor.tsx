import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { ListingForm } from '@/features/listings/ListingForm';
import type { ListingFormValues } from '@/features/listings/schemas';
import { EmptyState } from '@/components/common/EmptyState';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import type { Property } from '@/types';

const splitList = (value: string) => value.split(',').map((item) => item.trim()).filter(Boolean);

export default function ListingEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const property = useAppStore((s) => s.properties.find((p) => p.id === id));
  const user = useAppStore((s) => s.session.user);
  const upsertProperty = useAppStore((s) => s.upsertProperty);
  const isMissing = Boolean(id && !property);
  const unauthorized = Boolean(property && property.agentId !== user?.id) || user?.role !== 'agent';

  const save = (values: ListingFormValues) => {
    if (unauthorized) return;
    const resubmitted = property?.status === 'rejected';
    const next: Property = {
      id: property?.id || `p_${Date.now()}`,
      title: values.title.trim(),
      description: values.description.trim(),
      listingType: values.listingType,
      propertyType: values.propertyType,
      price: Number(values.price),
      currency: property?.currency || 'USD',
      address: values.address.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: values.postalCode.trim(),
      latitude: property?.latitude ?? 37.7749,
      longitude: property?.longitude ?? -122.4194,
      bedrooms: Number(values.bedrooms),
      bathrooms: Number(values.bathrooms),
      areaSqft: Number(values.areaSqft),
      furnishing: values.furnishing,
      amenities: splitList(values.amenities),
      features: splitList(values.features),
      images: [values.imageUrl.trim(), ...(property?.images || []).filter((image) => image !== values.imageUrl.trim())],
      coverImage: values.imageUrl.trim(),
      agentId: property?.agentId || user?.id || 'a1',
      agentName: property?.agentName || user?.fullName || 'Nestora Agent',
      agentAvatar: property?.agentAvatar || user?.avatarUrl,
      agentPhone: property?.agentPhone || user?.phone,
      status: resubmitted ? 'pending' : (property?.status || 'pending'),
      isFeatured: property?.isFeatured,
      isPopular: property?.isPopular,
      createdAt: property?.createdAt || new Date().toISOString(),
    };
    upsertProperty(next);
    const title = !property ? 'Listing created' : resubmitted ? 'Listing resubmitted' : 'Listing updated';
    const message = !property || resubmitted ? 'Your listing was sent for approval.' : 'Your changes were saved.';
    Alert.alert(title, message, [
      { text: 'Done', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}>
          <ArrowLeft size={20} color={Colors.light.primary} />
        </Pressable>
        <View>
          <Text style={styles.title}>{property ? 'Edit listing' : 'New listing'}</Text>
          <Text style={styles.subtitle}>{property ? 'Update the details buyers see.' : 'Add the details buyers will see.'}</Text>
        </View>
      </View>
      {isMissing ? (
        <EmptyState title="Listing not found" message="This listing could not be found." actionLabel="Go back" onAction={() => router.back()} />
      ) : unauthorized ? (
        <EmptyState title="Access restricted" message="Only the listing owner can edit this property." actionLabel="Go back" onAction={() => router.back()} />
      ) : (
        <ListingForm property={property} onSubmit={save} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EDF2EE', alignItems: 'center', justifyContent: 'center' },
  title: { ...Typography.h3, color: Colors.light.text },
  subtitle: { ...Typography.caption, color: Colors.light.textSecondary, marginTop: 2 },
});
