import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#4f46e5' : '#818cf8', // Electric Indigo
        light: mode === 'light' ? '#818cf8' : '#a5b4fc',
        dark: mode === 'light' ? '#3730a3' : '#4f46e5',
      },
      secondary: {
        main: mode === 'light' ? '#0ea5e9' : '#38bdf8', // Neon Sky Cyan
        light: mode === 'light' ? '#38bdf8' : '#7dd3fc',
        dark: mode === 'light' ? '#0284c7' : '#0369a1',
      },
      background: {
        default: mode === 'light' ? '#f8fafc' : '#030303', // Jet black for dark mode
        paper: mode === 'light' ? '#ffffff' : '#09090b', // Deep Obsidian paper
      },
      text: {
        primary: mode === 'light' ? '#0f172a' : '#f8fafc',
        secondary: mode === 'light' ? '#475569' : '#a1a1aa',
      },
      divider: mode === 'light' ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.04)',
    },
    typography: {
      fontFamily: "'Outfit', 'Inter', -apple-system, sans-serif",
      h1: { fontWeight: 900, letterSpacing: '-1.5px', lineHeight: 1.1 },
      h2: { fontWeight: 850, letterSpacing: '-1.2px', lineHeight: 1.15 },
      h3: { fontWeight: 800, letterSpacing: '-0.8px', lineHeight: 1.2 },
      h4: { fontWeight: 800, letterSpacing: '-0.6px', lineHeight: 1.25 },
      h5: { fontWeight: 700, letterSpacing: '-0.4px', lineHeight: 1.3 },
      h6: { fontWeight: 700, letterSpacing: '-0.2px', lineHeight: 1.3 },
      subtitle1: { fontWeight: 600, letterSpacing: '0px' },
      subtitle2: { fontWeight: 600, letterSpacing: '0px' },
      body1: { fontWeight: 400, letterSpacing: '0.1px' },
      body2: { fontWeight: 400, letterSpacing: '0.1px' },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.3px' },
    },
    shape: {
      borderRadius: 14,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color 0.3s ease, color 0.3s ease',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '10px',
            padding: '10px 22px',
            fontSize: '0.875rem',
            fontWeight: 650,
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: 'none',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: 'none',
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          },
          containedPrimary: {
            background: mode === 'light' ? '#0f172a' : '#ffffff', // High contrast clean buttons
            color: mode === 'light' ? '#ffffff' : '#000000',
            border: mode === 'light' ? 'none' : '1px solid rgba(255,255,255,0.1)',
            '&:hover': {
              background: mode === 'light' ? '#1e293b' : '#f4f4f5',
              boxShadow: mode === 'light' ? '0 10px 20px -10px rgba(15,23,42,0.3)' : '0 10px 20px -10px rgba(255,255,255,0.1)',
            },
          },
          outlinedPrimary: {
            borderColor: mode === 'light' ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.1)',
            color: mode === 'light' ? '#0f172a' : '#f8fafc',
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)',
              borderColor: mode === 'light' ? '#0f172a' : '#ffffff',
            },
          },
          text: {
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: '20px',
            backgroundColor: mode === 'light' ? '#ffffff' : '#09090b',
            border: `1px solid ${mode === 'light' ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.04)'}`,
            boxShadow: mode === 'light'
              ? '0 12px 30px -10px rgba(148, 163, 184, 0.08)'
              : '0 12px 30px -10px rgba(0, 0, 0, 0.3)',
            backgroundImage: 'none',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            '&:hover': {
              transform: 'translateY(-2px)',
              borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.08)',
              boxShadow: mode === 'light'
                ? '0 20px 40px -15px rgba(148, 163, 184, 0.15)'
                : '0 20px 40px -15px rgba(0, 0, 0, 0.5)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderRadius: '16px',
            border: `1px solid ${mode === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'}`,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: mode === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(3, 3, 3, 0.75)',
            backdropFilter: 'blur(20px)',
            color: mode === 'light' ? '#0f172a' : '#f8fafc',
            borderBottom: `1px solid ${mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.03)'}`,
            boxShadow: 'none',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: mode === 'light' ? '1px solid rgba(0,0,0,0.04)' : '1px solid rgba(255,255,255,0.03)',
            padding: '16px 20px',
            fontSize: '0.85rem',
          },
          head: {
            fontWeight: 650,
            fontSize: '0.825rem',
            letterSpacing: '0.3px',
            textTransform: 'uppercase',
            backgroundColor: mode === 'light' ? 'rgba(241, 245, 249, 0.4)' : 'rgba(15, 23, 42, 0.25)',
            color: mode === 'light' ? '#64748b' : '#71717a',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              fontSize: '0.875rem',
              backgroundColor: mode === 'light' ? 'rgba(0,0,0,0.01)' : 'rgba(255,255,255,0.01)',
              transition: 'all 0.2s ease-in-out',
              '& fieldset': {
                borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.06)',
                transition: 'all 0.2s ease-in-out',
              },
              '&:hover fieldset': {
                borderColor: mode === 'light' ? 'rgba(0,0,0,0.18)' : 'rgba(255, 255, 255, 0.15)',
              },
              '&.Mui-focused': {
                backgroundColor: 'transparent',
              },
              '&.Mui-focused fieldset': {
                borderWidth: '1px',
                borderColor: mode === 'light' ? '#4f46e5' : '#818cf8',
                boxShadow: mode === 'light' ? '0 0 0 3px rgba(79, 70, 229, 0.12)' : '0 0 0 3px rgba(129, 140, 248, 0.15)',
              },
            },
          },
        },
      },
    },
  });
