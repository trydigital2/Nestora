import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  background?: string;
  edges?: Edge[];
}

export function Screen({ children, scroll, padded = true, style, contentStyle, background = Colors.light.background, edges = ['top', 'left', 'right'] }: Props) {
  const insets = useSafeAreaInsets();
  if (scroll) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: background }, style]} edges={edges}>
        <ScrollView
          contentContainerStyle={[
            { paddingHorizontal: padded ? Spacing.xl : 0, paddingBottom: insets.bottom + Spacing.xl, paddingTop: Spacing.sm },
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }, style]} edges={edges}>
      <View style={[styles.inner, padded && { paddingHorizontal: Spacing.xl }, { paddingBottom: insets.bottom }, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  inner: { flex: 1, paddingTop: Spacing.sm },
});
