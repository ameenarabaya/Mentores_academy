import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0B141E',
      paper: '#162535',
    },
    primary: {
      main: '#74C0FC',
      light: '#A5D8FF',
      dark: '#339AF0',
      contrastText: '#0B141E',
    },
    secondary: {
      main: '#A7B4C2',
      light: '#D0D6DC',
      dark: '#6B7B8D',
    },
    success: {
      main: '#51CF66',
    },
    warning: {
      main: '#FFC078',
    },
    error: {
      main: '#FF6B6B',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#A7B4C2',
      disabled: '#6B7B8D',
    },
    divider: 'rgba(116, 192, 252, 0.15)',
  },
  typography: {
    fontFamily: '"Inter", "Tajawal", sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0B141E',
          scrollbarColor: '#339AF0 #0B141E',
          '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            backgroundColor: '#0B141E',
            width: '8px',
            height: '8px',
          },
          '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            borderRadius: 8,
            backgroundColor: 'rgba(116, 192, 252, 0.3)',
            minHeight: 24,
          },
          '&::-webkit-scrollbar-thumb:focus, & *::-webkit-scrollbar-thumb:focus': {
            backgroundColor: 'rgba(116, 192, 252, 0.5)',
          },
          '&::-webkit-scrollbar-thumb:active, & *::-webkit-scrollbar-thumb:active': {
            backgroundColor: 'rgba(116, 192, 252, 0.5)',
          },
          '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
            backgroundColor: 'rgba(116, 192, 252, 0.5)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          padding: '8px 24px',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 4px 14px rgba(116, 192, 252, 0.4)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(22, 37, 53, 0.7)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(116, 192, 252, 0.15)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
          borderRadius: '16px',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#0F1D2B',
            '& fieldset': {
              borderColor: 'rgba(116, 192, 252, 0.15)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(116, 192, 252, 0.3)',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#74C0FC',
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          backgroundColor: '#0F1D2B',
        },
      },
    },
  },
});

export default theme;
