import { createTheme } from '@mui/material';

// Dark navy look inspired by the TaskPlanet social page
export const BORDER = '#1d2740';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1e7bff' },
    error: { main: '#ff4d79' },
    background: { default: '#0b101d', paper: '#0c1220' },
    text: { primary: '#f2f4f8', secondary: '#8a93a6' },
    divider: BORDER,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Montserrat, Roboto, Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: `1px solid ${BORDER}`, borderRadius: 20, backgroundImage: 'none' } },
    },
    MuiAppBar: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 999 } } },
  },
});
