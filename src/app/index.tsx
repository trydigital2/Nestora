import { Redirect } from 'expo-router';

import { useAppStore } from '@/store/useAppStore';

export default function Index() {
  const { isAuthenticated, hasOnboarded, user } = useAppStore((s) => s.session);

  if (!hasOnboarded) return <Redirect href={'/(auth)/onboarding' as import('expo-router').Href} />;
  if (!isAuthenticated || !user) return <Redirect href={'/(auth)/welcome' as import('expo-router').Href} />;

  if (user.role === 'agent') return <Redirect href={'/(agent)' as import('expo-router').Href} />;
  if (user.role === 'admin') return <Redirect href={'/(admin)' as import('expo-router').Href} />;
  return <Redirect href={'/(buyer)' as import('expo-router').Href} />;
}
