import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Container, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = location.state?.from?.pathname || '/';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={returnTo} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await register(email, password, displayName.trim());
      } else {
        await login(email, password);
      }
      navigate(returnTo, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 9 } }}>
      <Box sx={{ backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1, p: { xs: 3, sm: 5 } }}>
        <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
          <Box>
            <Typography variant="h4" component="h1" fontWeight={750}>
              {isRegister ? 'Create your account' : 'Welcome back'}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {isRegister ? 'Sign up to shop MN Games.' : 'Sign in to your MN Games account.'}
            </Typography>
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          {isRegister && (
            <TextField
              label="Display name"
              autoComplete="name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              required
            />
          )}
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            inputProps={{ minLength: isRegister ? 6 : undefined }}
            required
          />
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </Button>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            {isRegister ? 'Already have an account? ' : 'New to MN Games? '}
            <RouterLink to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </RouterLink>
          </Typography>
        </Stack>
      </Box>
    </Container>
  );
}
