import { createTheme } from '@mui/material/styles';

export const ACTIVITY_META = {
  RUNNING: { label: 'Running', color: '#10B981', bg: 'rgba(16, 185, 129, 0.14)' },
  WALKING: { label: 'Walking', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.14)' },
  CYCLING: { label: 'Cycling', color: '#0EA5E9', bg: 'rgba(14, 165, 233, 0.14)' },
  SWIMMING: { label: 'Swimming', color: '#06B6D4', bg: 'rgba(6, 182, 212, 0.14)' },
  WEIGHT_TRAINING: { label: 'Weights', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.14)' },
  YOGA: { label: 'Yoga', color: '#14B8A6', bg: 'rgba(20, 184, 166, 0.14)' },
  HIIT: { label: 'HIIT', color: '#F43F5E', bg: 'rgba(244, 63, 94, 0.14)' },
  CARDIO: { label: 'Cardio', color: '#EC4899', bg: 'rgba(236, 72, 153, 0.14)' },
  STRETCHING: { label: 'Stretch', color: '#6366F1', bg: 'rgba(99, 102, 241, 0.14)' },
  OTHER: { label: 'Other', color: '#64748B', bg: 'rgba(100, 116, 139, 0.14)' },
};

export const buildTheme = (mode) => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#10B981' : '#059669',
        light: '#34D399',
        dark: '#047857',
      },
      secondary: {
        main: isDark ? '#818CF8' : '#4F46E5',
      },
      warning: {
        main: '#F59E0B',
      },
      background: {
        default: isDark ? '#0B0F19' : '#F4F7FB',
        paper: isDark ? '#121928' : '#FFFFFF',
      },
      text: {
        primary: isDark ? '#F8FAFC' : '#0F172A',
        secondary: isDark ? '#94A3B8' : '#475569',
      },
      divider: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)',
    },
    shape: {
      borderRadius: 16,
    },
    typography: {
      fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      h3: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800 },
      h4: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800 },
      h5: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 },
      h6: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: isDark
              ? '1px solid rgba(148, 163, 184, 0.14)'
              : '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow: isDark
              ? '0 10px 30px -10px rgba(0, 0, 0, 0.5)'
              : '0 10px 30px -12px rgba(15, 23, 42, 0.08)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
    },
  });
};
