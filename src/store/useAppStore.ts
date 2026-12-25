import { create } from 'zustand';
import type { AppPreferences, Appointment, Inquiry, Message, NotificationItem, Profile, Property, PropertyType, Role } from '@/types';
import { mockAppointments, mockInquiries, mockMessages, mockNotifications, mockProperties } from '@/constants/mock-data';

interface AppState {
  session: { user: Profile | null; isAuthenticated: boolean; hasOnboarded: boolean };
  properties: Property[];
  favorites: string[];
  inquiries: Inquiry[];
  appointments: Appointment[];
  notifications: NotificationItem[];
  messages: Message[];
  preferences: AppPreferences;
  search: { query: string; mode: 'all' | 'sale' | 'rent'; city: string; propertyType: 'all' | PropertyType; maxPrice: number | null };
  signInDemo: (role: Role, overrides?: Partial<Profile>) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<Profile, 'fullName' | 'phone' | 'location' | 'bio' | 'company'>>) => void;
  completeOnboarding: () => void;
  toggleFavorite: (propertyId: string) => void;
  addInquiry: (payload: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => Inquiry;
  updateInquiryStatus: (id: string, status: Inquiry['status']) => void;
  addAppointment: (payload: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => Appointment;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  sendMessage: (inquiryId: string, text: string) => Message | null;
  upsertProperty: (property: Property) => void;
  reviewProperty: (id: string, status: 'approved' | 'rejected') => void;
  deleteProperty: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  setPreference: (key: keyof AppPreferences, value: boolean) => void;
  resetDemoData: () => void;
  setSearch: (patch: Partial<AppState['search']>) => void;
}

const demoUsers: Record<Role, Profile> = {
  buyer: { id: 'b1', email: 'alex@example.com', fullName: 'Alex Morgan', role: 'buyer', location: 'San Francisco, CA', phone: '+14155550001' },
  agent: { id: 'a1', email: 'sophia@nestora.com', fullName: 'Sophia Bennett', role: 'agent', location: 'San Francisco, CA', phone: '+14155550132', company: 'Nestora Realty', bio: 'Helping people find places that feel like home.' },
  admin: { id: 'ad1', email: 'admin@nestora.com', fullName: 'Nestora Admin', role: 'admin', location: 'Remote' },
};

const defaultPreferences: AppPreferences = { pushNotifications: true, emailUpdates: false, favoriteAlerts: true };

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const makeNotification = (userId: string, title: string, body: string, type: NotificationItem['type']): NotificationItem => ({
  id: newId('n'),
  userId,
  title,
  body,
  read: false,
  createdAt: new Date().toISOString(),
  type,
});

export const useAppStore = create<AppState>((set) => ({
  session: { user: null, isAuthenticated: false, hasOnboarded: false },
  properties: mockProperties,
  favorites: ['p2'],
  inquiries: mockInquiries,
  appointments: mockAppointments,
  notifications: mockNotifications,
  messages: mockMessages,
  preferences: defaultPreferences,
  search: { query: '', mode: 'all', city: 'All locations', propertyType: 'all', maxPrice: null },
  signInDemo: (role, overrides) =>
    set({
      session: {
        user: { ...demoUsers[role], ...overrides, role },
        isAuthenticated: true,
        hasOnboarded: true,
      },
    }),
  signOut: () => set({ session: { user: null, isAuthenticated: false, hasOnboarded: true } }),
  updateProfile: (patch) =>
    set((s) => {
      const current = s.session.user;
      if (!current) return s;
      const nextName = patch.fullName?.trim() || current.fullName;
      const nextPhone = patch.phone !== undefined ? patch.phone.trim() : current.phone;
      const nextUser: Profile = {
        ...current,
        fullName: nextName,
        phone: nextPhone,
        location: patch.location !== undefined ? patch.location.trim() : current.location,
        bio: patch.bio !== undefined ? patch.bio.trim() : current.bio,
        company: patch.company !== undefined ? patch.company.trim() : current.company,
      };
      const properties = current.role === 'agent'
        ? s.properties.map((p) => (p.agentId === current.id ? { ...p, agentName: nextName, agentPhone: nextPhone } : p))
        : s.properties;
      return { session: { ...s.session, user: nextUser }, properties };
    }),
  completeOnboarding: () => set((s) => ({ session: { ...s.session, hasOnboarded: true } })),
  toggleFavorite: (propertyId) =>
    set((s) => ({ favorites: s.favorites.includes(propertyId) ? s.favorites.filter((id) => id !== propertyId) : [...s.favorites, propertyId] })),
  addInquiry: (payload) => {
    const inquiry: Inquiry = { ...payload, id: newId('inq'), status: 'new', createdAt: new Date().toISOString() };
    set((s) => ({
      inquiries: [inquiry, ...s.inquiries],
      messages: [{ id: newId('msg'), inquiryId: inquiry.id, senderId: inquiry.buyerId, senderName: inquiry.buyerName, text: inquiry.message, createdAt: inquiry.createdAt }, ...s.messages],
      notifications: [makeNotification(inquiry.agentId, 'New inquiry', `${inquiry.buyerName} asked about ${inquiry.propertyTitle}.`, 'inquiry'), ...s.notifications],
    }));
    return inquiry;
  },
  updateInquiryStatus: (id, status) =>
    set((s) => {
      const user = s.session.user;
      const inquiry = s.inquiries.find((i) => i.id === id);
      if (!user || !inquiry || (user.id !== inquiry.agentId && user.id !== inquiry.buyerId)) return s;
      return { inquiries: s.inquiries.map((i) => (i.id === id ? { ...i, status } : i)) };
    }),
  addAppointment: (payload) => {
    const apt: Appointment = { ...payload, id: newId('apt'), status: 'pending', createdAt: new Date().toISOString() };
    set((s) => ({
      appointments: [apt, ...s.appointments],
      notifications: [makeNotification(apt.agentId, 'Visit request', `${apt.buyerName} requested a visit to ${apt.propertyTitle}.`, 'appointment'), ...s.notifications],
    }));
    return apt;
  },
  updateAppointmentStatus: (id, status) =>
    set((s) => {
      const appointment = s.appointments.find((a) => a.id === id);
      if (!appointment) return s;
      const actor = s.session.user;
      let notifications = s.notifications;
      if (status === 'confirmed') {
        notifications = [makeNotification(appointment.buyerId, 'Visit confirmed', `${appointment.agentName} confirmed your visit to ${appointment.propertyTitle}.`, 'appointment'), ...s.notifications];
      } else if (status === 'completed') {
        notifications = [makeNotification(appointment.buyerId, 'Visit completed', `Your tour of ${appointment.propertyTitle} was marked completed.`, 'appointment'), ...s.notifications];
      } else if (status === 'cancelled') {
        const targetId = actor?.id === appointment.buyerId ? appointment.agentId : appointment.buyerId;
        const body = actor?.id === appointment.buyerId
          ? `${appointment.buyerName} cancelled their visit request for ${appointment.propertyTitle}.`
          : `${appointment.agentName} declined your visit request for ${appointment.propertyTitle}.`;
        notifications = [makeNotification(targetId, 'Visit cancelled', body, 'appointment'), ...s.notifications];
      }
      return { appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)), notifications };
    }),
  sendMessage: (inquiryId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return null;
    const inquiry = useAppStore.getState().inquiries.find((i) => i.id === inquiryId);
    if (!inquiry) return null;
    const sender = useAppStore.getState().session.user;
    if (!sender || (sender.id !== inquiry.buyerId && sender.id !== inquiry.agentId)) return null;
    const message: Message = {
      id: newId('msg'),
      inquiryId,
      senderId: sender.id,
      senderName: sender.fullName,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    const recipientId = sender.id === inquiry.buyerId ? inquiry.agentId : inquiry.buyerId;
    set((s) => ({
      messages: [...s.messages, message],
      inquiries: s.inquiries.map((i) => (i.id === inquiryId && sender.id === i.agentId ? { ...i, status: 'responded' as const } : i)),
      notifications: [makeNotification(recipientId, 'New message', `${sender.fullName} sent a message about ${inquiry.propertyTitle}.`, 'inquiry'), ...s.notifications],
    }));
    return message;
  },
  upsertProperty: (property) =>
    set((s) => {
      const existing = s.properties.find((p) => p.id === property.id);
      const notifyAdmin = !existing || (existing.status === 'rejected' && property.status === 'pending');
      return {
        properties: existing ? s.properties.map((p) => (p.id === property.id ? property : p)) : [property, ...s.properties],
        notifications: notifyAdmin ? [makeNotification('ad1', 'New listing', `${property.title} is waiting for approval.`, 'listing'), ...s.notifications] : s.notifications,
      };
    }),
  reviewProperty: (id, status) =>
    set((s) => {
      if (s.session.user?.role !== 'admin') return s;
      const property = s.properties.find((p) => p.id === id);
      if (!property || property.status === status) return s;
      const title = status === 'approved' ? 'Listing approved' : 'Listing rejected';
      const body = status === 'approved'
        ? `${property.title} is now live on Nestora.`
        : `${property.title} needs updates before approval.`;
      return {
        properties: s.properties.map((p) => (p.id === id ? { ...p, status } : p)),
        notifications: [makeNotification(property.agentId, title, body, 'listing'), ...s.notifications],
      };
    }),
  deleteProperty: (id) => set((s) => ({ properties: s.properties.filter((p) => p.id !== id), favorites: s.favorites.filter((f) => f !== id) })),
  markNotificationRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
  markAllNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => (n.userId === s.session.user?.id ? { ...n, read: true } : n)) })),
  clearNotifications: () => set((s) => ({ notifications: s.notifications.filter((n) => n.userId !== s.session.user?.id) })),
  setPreference: (key, value) => set((s) => ({ preferences: { ...s.preferences, [key]: value } })),
  resetDemoData: () =>
    set((s) => ({
      properties: mockProperties,
      favorites: ['p2'],
      inquiries: mockInquiries,
      appointments: mockAppointments,
      notifications: mockNotifications,
      messages: mockMessages,
      search: { query: '', mode: 'all', city: 'All locations', propertyType: 'all', maxPrice: null },
      session: s.session,
    })),
  setSearch: (patch) => set((s) => ({ search: { ...s.search, ...patch } })),
}));
