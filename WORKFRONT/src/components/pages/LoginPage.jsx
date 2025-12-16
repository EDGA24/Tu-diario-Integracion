import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LoginContainer from '../organisms/LoginContainer';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1e3c72',
    },
    secondary: {
      main: '#2a5298',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

const LoginPage = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LoginContainer />
    </ThemeProvider>
  );
};

export default LoginPage;