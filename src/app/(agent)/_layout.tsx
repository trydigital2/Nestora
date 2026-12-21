import { Tabs } from 'expo-router';
import { LayoutDashboard, Building2, MessageSquare, CalendarDays, User } from 'lucide-react-native';
import { Colors } from '@/constants/theme';

export default function AgentLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: Colors.light.primary, tabBarInactiveTintColor: '#8E9691', tabBarStyle: { backgroundColor: '#FCFCFA', borderTopColor: '#E7EAE7', height: 88, paddingTop: 8 }, tabBarLabelStyle: { fontSize: 12, fontWeight: '600' } }}>
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} /> }} />
      <Tabs.Screen name="listings" options={{ title: 'Listings', tabBarIcon: ({ color, size }) => <Building2 color={color} size={size} /> }} />
      <Tabs.Screen name="listing-editor" options={{ href: null }} />
      <Tabs.Screen name="inquiries" options={{ title: 'Inquiries', tabBarIcon: ({ color, size }) => <MessageSquare color={color} size={size} /> }} />
      <Tabs.Screen name="appointments" options={{ title: 'Visits', tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
    </Tabs>
  );
}
