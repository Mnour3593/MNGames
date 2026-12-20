import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Alert, Box, CircularProgress, CssBaseline } from '@mui/material';
import { isFirebaseConfigured } from './firebase';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StorefrontPage from './pages/StorefrontPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Navbar />
      {!isFirebaseConfigured && (
        <Alert severity="warning" square>
          Firebase is not configured. Copy .env.example to .env and add your Firebase web app values.
        </Alert>
      )}
      <Routes>
        <Route path="/" element={<StorefrontPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CssBaseline />
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
