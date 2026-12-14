/**
 * Circular Craft Premium — Modern Editorial Recommerce Design Tokens
 */
export const CIRCULAR_CRAFT_TOKENS = {
  colors: {
    light: {
      primary: '#14362B',
      background: '#F8F6F1',
      accent: '#C96A2B',
      secondary: '#DDE7DB',
      textPrimary: '#1C2822',
      surface: '#FFFFFF',
      surfaceMuted: '#EAE4D8',
      textMuted: '#647069',
      success: '#15803D',
      warning: '#B45309',
      error: '#B91C1C',
      info: '#2563EB',
    },
    dark: {
      background: '#101713',
      surface: '#1A2420',
      primary: '#3B7A62',
      accent: '#E07D3C',
      textPrimary: '#F3F1EC',
      textMuted: '#9CA8A1',
    },
  },
  typography: {
    displayFont: 'Instrument Serif',
    bodyFont: 'Plus Jakarta Sans',
  },
  spacing: {
    unit: 8,
  },
  radii: {
    sm: '0.375rem',
    md: '0.625rem',
    lg: '0.875rem',
    xl: '1.25rem',
    pill: '9999px',
  },
} as const;
