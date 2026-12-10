import { create } from 'zustand';
import type { Appointment, Inquiry, Profile, Property, Role } from '@/types';
import { mockAppointments, mockInquiries, mockProperties } from '@/constants/mock-data';

interface AppState {
  session: { user: Profile | null; isAuthenticated: boolean; hasOnboarded: boolean };
  properties: Property[];
  favorites: string[];
  inquiries: Inquiry[];
  appointments: Appointment[];
  search: { query: string; mode: 'all' | 'sale' | 'rent'; city: string };
  signInDemo: (role: Role, overrides?: Partial<Profile>) => void;
  signOut: () => void;
  completeOnboarding: () => void;
  toggleFavorite: (propertyId: string) => void;
  addInquiry: (payload: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => void;
  addAppointment: (payload: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => Appointment;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  upsertProperty: (property: Property) => void;
  deleteProperty: (id: string) => void;
  setSearch: (patch: Partial<AppState['search']>) => void;
}

const demoUsers: Record<Role, Profile> = {
  buyer: { id: 'b1', email: 'alex@example.com', fullName: 'Alex Morgan', role: 'buyer', location: 'San Francisco, CA', phone: '+14155550001' },
  agent: { id: 'a1', email: 'sophia@nestora.com', fullName: 'Sophia Bennett', role: 'agent', location: 'San Francisco, CA', phone: '+14155550132', company: 'Nestora Realty', bio: 'Helping people find places that feel like home.' },
  admin: { id: 'ad1', email: 'admin@nestora.com', fullName: 'Nestora Admin', role: 'admin', location: 'Remote' },
};

export const useAppStore = create<AppState>((set) => ({
  session: { user: null, isAuthenticated: false, hasOnboarded: false },
  properties: mockProperties,
  favorites: ['p2'],
  inquiries: mockInquiries,
  appointments: mockAppointments,
  search: { query: '', mode: 'all', city: 'All locations' },
  signInDemo: (role, overrides) =>
    set({
      session: {
        user: { ...demoUsers[role], ...overrides, role },
        isAuthenticated: true,
        hasOnboarded: true,
      },
    }),
  signOut: () => set({ session: { user: null, isAuthenticated: false, hasOnboarded: true } }),
  completeOnboarding: () => set((s) => ({ session: { ...s.session, hasOnboarded: true } })),
  toggleFavorite: (propertyId) =>
    set((s) => ({ favorites: s.favorites.includes(propertyId) ? s.favorites.filter((id) => id !== propertyId) : [...s.favorites, propertyId] })),
  addInquiry: (payload) =>
    set((s) => ({ inquiries: [{ ...payload, id: `inq_${Date.now()}`, status: 'new', createdAt: new Date().toISOString() }, ...s.inquiries] })),
  addAppointment: (payload) => {
    const apt: Appointment = { ...payload, id: `apt_${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() };
    set((s) => ({ appointments: [apt, ...s.appointments] }));
    return apt;
  },
  updateAppointmentStatus: (id, status) => set((s) => ({ appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)) })),
  upsertProperty: (property) =>
    set((s) => {
      const exists = s.properties.some((p) => p.id === property.id);
      return { properties: exists ? s.properties.map((p) => (p.id === property.id ? property : p)) : [property, ...s.properties] };
    }),
  deleteProperty: (id) => set((s) => ({ properties: s.properties.filter((p) => p.id !== id), favorites: s.favorites.filter((f) => f !== id) })),
  setSearch: (patch) => set((s) => ({ search: { ...s.search, ...patch } })),
}));
