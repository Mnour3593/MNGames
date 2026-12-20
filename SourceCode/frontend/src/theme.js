import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2563EB',
      contrastText: '#F5F5F5',
    },
    background: {
      default: '#121212',
      paper: '#1C1C1C',
    },
    text: {
      primary: '#F5F5F5',
      secondary: '#A3A3A3',
    },
    divider: '#2A2A2A',
    success: { main: '#4CAF50' },
    warning: { main: '#D6A53A' },
    error: { main: '#B85C5C' },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minWidth: 320,
          backgroundColor: '#121212',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 7,
          boxShadow: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid #2A2A2A',
          boxShadow: 'none',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: {
          borderColor: '#2A2A2A',
        },
      },
    },
  },
});

export default theme;
