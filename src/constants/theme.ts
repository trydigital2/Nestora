import { Platform } from 'react-native';

export const Colors = {
  light: {
    primary: '#173C35',
    secondary: '#A8B9A2',
    background: '#F8F8F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F3EF',
    text: '#202522',
    textSecondary: '#858B86',
    accent: '#C9A66B',
    border: '#E4E7E2',
    danger: '#C85C5C',
    success: '#4F8A6A',
    tint: '#173C35',
    icon: '#5E6762',
    tabIconDefault: '#8A918C',
    tabIconSelected: '#173C35',
  },
  dark: {
    primary: '#A8B9A2',
    secondary: '#2A4E46',
    background: '#121614',
    surface: '#1A1F1D',
    surfaceAlt: '#232927',
    text: '#F4F6F4',
    textSecondary: '#A7AEAA',
    accent: '#D3B57F',
    border: '#323936',
    danger: '#E07A7A',
    success: '#74B08F',
    tint: '#A8B9A2',
    icon: '#B8BEB9',
    tabIconDefault: '#8E9691',
    tabIconSelected: '#E7ECE8',
  },
} as const;

export type ThemeName = keyof typeof Colors;
export type Theme = typeof Colors.light;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const Typography = {
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700' as const },
  h2: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyMedium: { fontSize: 15, lineHeight: 22, fontWeight: '500' as const },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    rounded: 'System',
    mono: 'Menlo',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
});

export const Shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#111714',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    android: { elevation: 2 },
    default: {
      shadowColor: '#111714',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
  }),
};
