import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';

const { width } = Dimensions.get('window');
const slides = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1400&q=80&auto=format&fit=crop',
    title: 'Discover homes that feel right',
    subtitle: 'Explore curated properties with a calm, premium experience built for confident decisions.',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1400&q=80&auto=format&fit=crop',
    title: 'Search smarter, move faster',
    subtitle: 'Filter by location, budget, and lifestyle details to find the place that truly fits you.',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1400&q=80&auto=format&fit=crop',
    title: 'Connect with trusted agents',
    subtitle: 'Schedule visits, send inquiries, and manage your journey from discovery to move-in.',
  },
];

export default function Onboarding() {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const finish = () => {
    completeOnboarding();
    router.replace('/(auth)/welcome' as import('expo-router').Href);
  };

  const next = () => {
    if (index < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      finish();
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Image source={{ uri: item.image }} style={styles.image} contentFit="cover" transition={300} />
            <View style={styles.overlay} />
            <SafeAreaView style={styles.topBar} edges={['top']}>
              <View style={styles.brandPill}>
                <Text style={styles.brand}>Nestora</Text>
              </View>
              <Pressable onPress={finish} hitSlop={10} accessibilityRole="button" accessibilityLabel="Skip onboarding">
                <Text style={styles.skip}>Skip</Text>
              </Pressable>
            </SafeAreaView>
          </View>
        )}
      />
      <SafeAreaView edges={['bottom']} style={styles.sheet}>
        <View style={styles.dots}>
          {slides.map((s, i) => (
            <View key={s.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <Text style={styles.title}>{slides[index].title}</Text>
        <Text style={styles.subtitle}>{slides[index].subtitle}</Text>
        <Button label={index === slides.length - 1 ? 'Get started' : 'Continue'} onPress={next} fullWidth style={styles.btn} />
        <Text style={styles.footer}>Find Your Place. Build Your Future.</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  slide: { width, height: '62%' },
  image: { ...StyleSheet.absoluteFill },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(23,60,53,0.18)' },
  topBar: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandPill: { backgroundColor: 'rgba(248,248,245,0.92)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill },
  brand: { fontSize: 16, fontWeight: '700', color: Colors.light.primary, letterSpacing: 0.3 },
  skip: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: '42%',
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  dots: { flexDirection: 'row', gap: 8, marginBottom: Spacing.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D5DDD8' },
  dotActive: { width: 24, backgroundColor: Colors.light.primary },
  title: { ...Typography.title, color: Colors.light.text, marginBottom: Spacing.sm, maxWidth: 320 },
  subtitle: { ...Typography.body, color: Colors.light.textSecondary, marginBottom: Spacing.xl, maxWidth: 320 },
  btn: { marginTop: 'auto' },
  footer: { ...Typography.caption, color: Colors.light.textSecondary, textAlign: 'center', marginTop: Spacing.lg, marginBottom: Spacing.sm },
});
