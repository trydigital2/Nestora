import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ImagePlus } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { listingSchema, type ListingFormValues } from '@/features/listings/schemas';
import type { Furnishing, ListingType, Property, PropertyType } from '@/types';

const placeholderImage = 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80&auto=format&fit=crop';

const defaults: ListingFormValues = {
  title: '',
  description: '',
  listingType: 'sale',
  propertyType: 'apartment',
  furnishing: 'semi-furnished',
  price: '',
  bedrooms: '1',
  bathrooms: '1',
  areaSqft: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  amenities: '',
  features: '',
  imageUrl: placeholderImage,
};

const listingTypes: ListingType[] = ['sale', 'rent'];
const propertyTypes: PropertyType[] = ['apartment', 'house', 'villa', 'studio', 'condo', 'townhouse'];
const furnishings: Furnishing[] = ['furnished', 'semi-furnished', 'unfurnished'];

export function valuesFromProperty(property?: Property): ListingFormValues {
  if (!property) return defaults;
  return {
    title: property.title,
    description: property.description,
    listingType: property.listingType,
    propertyType: property.propertyType,
    furnishing: property.furnishing,
    price: String(property.price),
    bedrooms: String(property.bedrooms),
    bathrooms: String(property.bathrooms),
    areaSqft: String(property.areaSqft),
    address: property.address,
    city: property.city,
    state: property.state,
    postalCode: property.postalCode,
    amenities: property.amenities.join(', '),
    features: property.features.join(', '),
    imageUrl: property.coverImage || placeholderImage,
  };
}

export function ListingForm({ property, onSubmit }: { property?: Property; onSubmit: (values: ListingFormValues) => void }) {
  const { control, handleSubmit, formState: { errors } } = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: valuesFromProperty(property),
  });

  const pickCoverPhoto = async (onChange: (uri: string) => void) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to pick a property cover photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      onChange(result.assets[0].uri);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Controller control={control} name="title" render={({ field }) => <Input label="Listing title" value={field.value} onChangeText={field.onChange} error={errors.title?.message} placeholder="e.g. The Verdant Residence" />} />
      <Controller control={control} name="description" render={({ field }) => <Input label="Description" value={field.value} onChangeText={field.onChange} error={errors.description?.message} placeholder="Describe the property" multiline numberOfLines={4} style={styles.multiline} />} />

      <Controller control={control} name="listingType" render={({ field }) => (
        <OptionGroup label="Listing type" options={listingTypes} value={field.value} onChange={field.onChange} error={errors.listingType?.message} />
      )} />
      <Controller control={control} name="propertyType" render={({ field }) => (
        <OptionGroup label="Property type" options={propertyTypes} value={field.value} onChange={field.onChange} error={errors.propertyType?.message} />
      )} />
      <Controller control={control} name="furnishing" render={({ field }) => (
        <OptionGroup label="Furnishing" options={furnishings} value={field.value} onChange={field.onChange} error={errors.furnishing?.message} />
      )} />

      <Controller control={control} name="price" render={({ field }) => <Input label="Price (USD)" value={field.value} onChangeText={field.onChange} error={errors.price?.message} keyboardType="numeric" placeholder="425000" />} />
      <View style={styles.row}>
        <View style={styles.rowItem}><Controller control={control} name="bedrooms" render={({ field }) => <Input label="Bedrooms" value={field.value} onChangeText={field.onChange} error={errors.bedrooms?.message} keyboardType="numeric" />} /></View>
        <View style={styles.rowItem}><Controller control={control} name="bathrooms" render={({ field }) => <Input label="Bathrooms" value={field.value} onChangeText={field.onChange} error={errors.bathrooms?.message} keyboardType="numeric" />} /></View>
      </View>
      <Controller control={control} name="areaSqft" render={({ field }) => <Input label="Area (sq ft)" value={field.value} onChangeText={field.onChange} error={errors.areaSqft?.message} keyboardType="numeric" placeholder="1680" />} />

      <Controller control={control} name="address" render={({ field }) => <Input label="Street address" value={field.value} onChangeText={field.onChange} error={errors.address?.message} placeholder="18 Parkview Avenue" />} />
      <View style={styles.row}>
        <View style={styles.rowItem}><Controller control={control} name="city" render={({ field }) => <Input label="City" value={field.value} onChangeText={field.onChange} error={errors.city?.message} />} /></View>
        <View style={styles.rowItem}><Controller control={control} name="state" render={({ field }) => <Input label="State" value={field.value} onChangeText={field.onChange} error={errors.state?.message} />} /></View>
      </View>
      <Controller control={control} name="postalCode" render={({ field }) => <Input label="Postal code" value={field.value} onChangeText={field.onChange} error={errors.postalCode?.message} keyboardType="numeric" />} />

      <Controller control={control} name="amenities" render={({ field }) => <Input label="Amenities" value={field.value} onChangeText={field.onChange} hint="Separate multiple amenities with commas" placeholder="Parking, Gym, Garden" />} />
      <Controller control={control} name="features" render={({ field }) => <Input label="Features" value={field.value} onChangeText={field.onChange} hint="Separate multiple features with commas" placeholder="Corner Unit, Park View" />} />
      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <View style={styles.group}>
            <Text style={styles.label}>Cover photo</Text>
            {field.value ? <Image source={{ uri: field.value }} style={styles.preview} contentFit="cover" /> : null}
            <Pressable
              onPress={() => pickCoverPhoto(field.onChange)}
              accessibilityRole="button"
              accessibilityLabel="Choose cover photo from library"
              style={({ pressed }) => [styles.photoBtn, pressed && styles.optionPressed]}
            >
              <ImagePlus size={18} color={Colors.light.primary} />
              <Text style={styles.photoBtnText}>Choose photo from library</Text>
            </Pressable>
            <Input label="Or paste image URL" value={field.value} onChangeText={field.onChange} error={errors.imageUrl?.message} autoCapitalize="none" />
          </View>
        )}
      />

      <Button label={property ? 'Save changes' : 'Create listing'} onPress={handleSubmit(onSubmit)} fullWidth style={styles.submit} />
    </ScrollView>
  );
}

function OptionGroup<T extends string>({ label, options, value, onChange, error }: { label: string; options: readonly T[]; value: T; onChange: (value: T) => void; error?: string }) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => (
          <PressableOption key={option} label={option} selected={option === value} onPress={() => onChange(option)} />
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

function PressableOption({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.optionPressed]}
    >
      <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label.replace('-', ' ')}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: Spacing.xxxl },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.md },
  rowItem: { flex: 1 },
  group: { gap: 8 },
  label: { ...Typography.small, color: Colors.light.text, fontWeight: '600' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: Radius.pill, backgroundColor: Colors.light.surfaceAlt, borderWidth: 1, borderColor: Colors.light.border },
  optionSelected: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  optionPressed: { opacity: 0.8 },
  optionLabel: { ...Typography.caption, color: Colors.light.text, textTransform: 'capitalize' },
  optionLabelSelected: { color: '#FFFFFF' },
  error: { ...Typography.caption, color: '#C85C5C' },
  preview: { width: '100%', height: 180, borderRadius: Radius.lg, backgroundColor: '#DDE3DE' },
  photoBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: Radius.md, backgroundColor: '#EDF2EE', borderWidth: 1, borderColor: '#DCE7E0' },
  photoBtnText: { ...Typography.small, color: Colors.light.primary, fontWeight: '700' },
  submit: { marginTop: Spacing.lg },
});
