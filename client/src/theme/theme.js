import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#4f46e5' : '#6366f1', // Indigo
        light: mode === 'light' ? '#818cf8' : '#a5b4fc',
        dark: mode === 'light' ? '#3730a3' : '#4338ca',
      },
      secondary: {
        main: mode === 'light' ? '#0ea5e9' : '#38bdf8', // Sky blue/Teal accent
      },
      background: {
        default: mode === 'light' ? '#f8fafc' : '#0f172a', // Slate-50 / Slate-900
        paper: mode === 'light' ? '#ffffff' : '#1e293b', // White / Slate-800
      },
      text: {
        primary: mode === 'light' ? '#0f172a' : '#f8fafc',
        secondary: mode === 'light' ? '#475569' : '#94a3b8',
      },
      divider: mode === 'light' ? '#e2e8f0' : '#334155',
    },
    typography: {
      fontFamily: "'Outfit', sans-serif",
      h1: { fontWeight: 800 },
      h2: { fontWeight: 700 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500 },
      body1: { fontWeight: 400 },
      body2: { fontWeight: 400 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '10px',
            padding: '8px 20px',
            transition: 'all 0.2s ease-in-out',
            boxShadow: 'none',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.15)',
            },
          },
          containedPrimary: {
            background: mode === 'light' ? 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' : 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
            color: '#ffffff',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: '16px',
            boxShadow: mode === 'light' 
              ? '0 4px 20px -2px rgba(148, 163, 184, 0.12)' 
              : '0 4px 20px -2px rgba(0, 0, 0, 0.3)',
            border: `1px solid ${mode === 'light' ? '#e2e8f0' : '#334155'}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: mode === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(12px)',
            color: mode === 'light' ? '#0f172a' : '#f8fafc',
            borderBottom: `1px solid ${mode === 'light' ? '#e2e8f0' : '#334155'}`,
            boxShadow: 'none',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 600,
            backgroundColor: mode === 'light' ? '#f1f5f9' : '#1e293b',
          },
        },
      },
    },
  });
