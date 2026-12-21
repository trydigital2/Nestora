export type Role = 'buyer' | 'agent' | 'admin';

export type ListingType = 'sale' | 'rent';
export type PropertyType = 'apartment' | 'house' | 'villa' | 'studio' | 'condo' | 'townhouse';
export type Furnishing = 'furnished' | 'semi-furnished' | 'unfurnished';
export type PropertyStatus = 'pending' | 'approved' | 'rejected' | 'active' | 'inactive';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  role: Role;
  location?: string;
  bio?: string;
  company?: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  listingType: ListingType;
  propertyType: PropertyType;
  price: number;
  currency: 'USD' | 'INR';
  address: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  furnishing: Furnishing;
  amenities: string[];
  features: string[];
  images: string[];
  coverImage: string;
  agentId: string;
  agentName: string;
  agentAvatar?: string;
  agentPhone?: string;
  status: PropertyStatus;
  isFeatured?: boolean;
  isPopular?: boolean;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'reschedule_requested';

export interface Appointment {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyAddress: string;
  buyerId: string;
  buyerName: string;
  agentId: string;
  agentName: string;
  scheduledAt: string;
  note?: string;
  status: AppointmentStatus;
  createdAt: string;
}

export type InquiryStatus = 'new' | 'responded' | 'closed';

export interface Inquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  agentId: string;
  agentName: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  type: 'inquiry' | 'appointment' | 'listing' | 'system';
}

export interface Message {
  id: string;
  inquiryId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface AppPreferences {
  pushNotifications: boolean;
  emailUpdates: boolean;
  favoriteAlerts: boolean;
}
