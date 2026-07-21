import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#6366f1' : '#818cf8', // Indigo
        light: mode === 'light' ? '#a5b4fc' : '#c7d2fe',
        dark: mode === 'light' ? '#4338ca' : '#4f46e5',
      },
      secondary: {
        main: mode === 'light' ? '#0ea5e9' : '#38bdf8', // Cyan
        light: mode === 'light' ? '#38bdf8' : '#7dd3fc',
        dark: mode === 'light' ? '#0284c7' : '#0369a1',
      },
      background: {
        default: mode === 'light' ? '#f8fafc' : '#090d16', // Sleek dark slate
        paper: mode === 'light' ? '#ffffff' : '#111827', // Card/dialog background
      },
      text: {
        primary: mode === 'light' ? '#0f172a' : '#f8fafc',
        secondary: mode === 'light' ? '#475569' : '#94a3b8',
      },
      divider: mode === 'light' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.06)',
    },
    typography: {
      fontFamily: "'Outfit', 'Inter', sans-serif",
      h1: { fontWeight: 800, letterSpacing: '-1.5px' },
      h2: { fontWeight: 800, letterSpacing: '-1px' },
      h3: { fontWeight: 700, letterSpacing: '-0.5px' },
      h4: { fontWeight: 700, letterSpacing: '-0.5px' },
      h5: { fontWeight: 650, letterSpacing: '-0.3px' },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500, letterSpacing: '0.1px' },
      subtitle2: { fontWeight: 500 },
      body1: { fontWeight: 400 },
      body2: { fontWeight: 400 },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.3px' },
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '12px',
            padding: '10px 24px',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: 'none',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: mode === 'light'
                ? '0 10px 20px -10px rgba(99, 102, 241, 0.4)'
                : '0 10px 20px -10px rgba(129, 140, 248, 0.3)',
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          },
          containedPrimary: {
            background: mode === 'light'
              ? 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)'
              : 'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)',
            color: '#ffffff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            '&:hover': {
              background: mode === 'light'
                ? 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)'
                : 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
            },
          },
          outlinedPrimary: {
            borderColor: mode === 'light' ? 'rgba(99, 102, 241, 0.3)' : 'rgba(129, 140, 248, 0.3)',
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(99, 102, 241, 0.04)' : 'rgba(129, 140, 248, 0.04)',
              borderColor: mode === 'light' ? '#6366f1' : '#818cf8',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: '24px',
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(17, 24, 39, 0.65)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${mode === 'light' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.06)'}`,
            boxShadow: mode === 'light'
              ? '0 20px 40px -15px rgba(148, 163, 184, 0.15)'
              : '0 20px 40px -15px rgba(0, 0, 0, 0.4)',
            backgroundImage: 'none',
            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: mode === 'light'
                ? '0 30px 60px -20px rgba(148, 163, 184, 0.25)'
                : '0 30px 60px -20px rgba(0, 0, 0, 0.6)',
            },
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
            background: mode === 'light' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(9, 13, 22, 0.7)',
            backdropFilter: 'blur(20px)',
            color: mode === 'light' ? '#0f172a' : '#f8fafc',
            borderBottom: `1px solid ${mode === 'light' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.05)'}`,
            boxShadow: 'none',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: mode === 'light' ? '1px solid rgba(99, 102, 241, 0.04)' : '1px solid rgba(255, 255, 255, 0.04)',
            padding: '16px 20px',
          },
          head: {
            fontWeight: 650,
            backgroundColor: mode === 'light' ? 'rgba(241, 245, 249, 0.6)' : 'rgba(30, 41, 59, 0.5)',
            color: mode === 'light' ? '#475569' : '#94a3b8',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: '14px',
              transition: 'all 0.2s ease-in-out',
              '& fieldset': {
                borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)',
                transition: 'all 0.2s ease-in-out',
              },
              '&:hover fieldset': {
                borderColor: mode === 'light' ? 'rgba(99, 102, 241, 0.4)' : 'rgba(129, 140, 248, 0.4)',
              },
              '&.Mui-focused fieldset': {
                borderWidth: '2px',
                borderColor: mode === 'light' ? '#6366f1' : '#818cf8',
              },
            },
          },
        },
      },
    },
  });
