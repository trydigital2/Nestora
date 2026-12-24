import { z } from 'zod';

const positiveNumber = z
  .string()
  .min(1, 'This field is required')
  .refine((value) => Number(value) > 0, 'Enter a number greater than zero');

export const listingSchema = z.object({
  title: z.string().trim().min(4, 'Enter a title of at least 4 characters'),
  description: z.string().trim().min(20, 'Add a description of at least 20 characters'),
  listingType: z.enum(['sale', 'rent']),
  propertyType: z.enum(['apartment', 'house', 'villa', 'studio', 'condo', 'townhouse']),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']),
  price: positiveNumber,
  bedrooms: positiveNumber,
  bathrooms: positiveNumber,
  areaSqft: positiveNumber,
  address: z.string().trim().min(4, 'Enter a street address'),
  city: z.string().trim().min(2, 'Enter a city'),
  state: z.string().trim().min(2, 'Enter a state'),
  postalCode: z.string().trim().min(3, 'Enter a postal code'),
  amenities: z.string(),
  features: z.string(),
  imageUrl: z
    .string()
    .trim()
    .refine((value) => /^(https?|file|content):\/\/.+/i.test(value) || value.startsWith('data:image/'), 'Enter a valid image URL or pick a photo'),
});

export type ListingFormValues = z.infer<typeof listingSchema>;
