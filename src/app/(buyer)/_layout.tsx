import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Home, Search, Heart, CalendarDays, User } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export default function BuyerLayout() {
  const user = useAppStore((s) => s.session.user);
  const notifications = useAppStore((s) => s.notifications);
  const unread = notifications.filter((n) => n.userId === user?.id && !n.read).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.light.primary,
        tabBarInactiveTintColor: '#8E9691',
        tabBarStyle: { backgroundColor: '#FCFCFA', borderTopColor: '#E7EAE7', height: 88, paddingTop: 8 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: ({ color, size }) => <Search color={color} size={size} /> }} />
      <Tabs.Screen name="favorites" options={{ title: 'Saved', tabBarIcon: ({ color, size }) => <Heart color={color} size={size} /> }} />
      <Tabs.Screen name="appointments" options={{ title: 'Visits', tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="messages" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <View>
              <User color={color} size={size} />
              {unread > 0 ? <View style={styles.badge} /> : null}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', top: -1, right: -2, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.light.danger, borderWidth: 1, borderColor: '#FCFCFA' },
});
