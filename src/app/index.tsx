import { Redirect } from 'expo-router';

import { useAppStore } from '@/store/useAppStore';

export default function Index() {
  const { isAuthenticated, hasOnboarded, user } = useAppStore((s) => s.session);

  if (!hasOnboarded) return <Redirect href={'/(auth)/onboarding' as any} />;
  if (!isAuthenticated || !user) return <Redirect href={'/(auth)/welcome' as any} />;

  if (user.role === 'agent') return <Redirect href={'/(agent)' as any} />;
  if (user.role === 'admin') return <Redirect href={'/(admin)' as any} />;
  return <Redirect href={'/(buyer)' as any} />;
}
