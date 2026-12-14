export const colors = {
  background: '#10121B',
  white: '#FFFFFF',
  surface: '#1D202B',
  surfaceRaised: '#252A3A',
  navy: '#F4F5F7',
  text: '#E5E8F0',
  muted: '#A2A8B8',
  blue: '#596BFF',
  sky: '#242A49',
  accent: '#30364C',
  accentText: '#B6C2FF',
  border: '#343849',
  red: '#FF7C8B',
  success: '#66D2A0',
  warningBg: '#40382C',
  warningText: '#FFD18A',
} as const;
export const spacing = { xs: 4, sm: 8, md: 14, lg: 20, xl: 28, xxl: 36 } as const;
export const radius = { sm: 8, md: 14, lg: 20, xl: 26, pill: 999 } as const;
export const typography = { title: 28, heading: 20, body: 15, caption: 12 } as const;
export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 4,
  },
} as const;
